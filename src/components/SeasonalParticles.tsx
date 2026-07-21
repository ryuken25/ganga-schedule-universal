'use client';

import { useEffect, useRef } from 'react';
import type { SeasonId } from '@/lib/seasons';
import { SEASONS } from '@/lib/seasons';

type Particle = {
  img: HTMLImageElement;
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  rot: number;
  rotSpeed: number;
  opacity: number;
  wobble: number;
  wobbleSpeed: number;
};

export default function SeasonalParticles({ season }: { season: SeasonId }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles: Particle[] = [];
    let animId = 0;
    let cancelled = false;
    let wind = 0;
    let windTarget = 0;
    let windTick = 0;
    const imageCache = new Map<string, HTMLImageElement>();

    const loadImage = (src: string) => {
      const hit = imageCache.get(src);
      if (hit) return Promise.resolve(hit);
      return new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.onload = () => {
          imageCache.set(src, img);
          resolve(img);
        };
        img.onerror = () => resolve(null);
        img.src = src;
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const init = async () => {
      const assets = SEASONS[season].particles;
      const imgs = (await Promise.all(assets.map(loadImage))).filter(Boolean) as HTMLImageElement[];
      if (cancelled || !imgs.length) {
        particles = [];
        return;
      }
      const count = window.innerWidth < 500 ? 30 : 46;
      const next: Particle[] = [];
      for (let i = 0; i < count; i++) {
        const img = imgs[Math.floor(Math.random() * imgs.length)];
        next.push({
          img,
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight - window.innerHeight,
          size: 14 + Math.random() * (season === 'tsuyu' ? 12 : 24),
          speedY: 0.35 + Math.random() * 1.15,
          speedX: (Math.random() - 0.5) * 0.55,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.03,
          opacity: 0.5 + Math.random() * 0.45,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.01 + Math.random() * 0.02,
        });
      }
      particles = next;
    };

    const update = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const attract = 130;
      const mouse = mouseRef.current;

      // gentle wind gusts
      windTick += 1;
      if (windTick % 180 === 0) {
        windTarget = (Math.random() - 0.5) * (season === 'autumn' || season === 'spring' ? 0.9 : 0.45);
      }
      wind += (windTarget - wind) * 0.02;

      for (const p of particles) {
        p.wobble += p.wobbleSpeed;
        p.x += p.speedX + Math.sin(p.wobble) * 0.45 + wind;
        p.y += p.speedY + (season === 'tsuyu' ? 0.25 : 0);
        p.rot += p.rotSpeed + wind * 0.01;

        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < attract && dist > 8) {
          const force = (1 - dist / attract) * 0.85;
          p.x += dx * force * 0.045;
          p.y += dy * force * 0.045;
        }

        if (p.y > h + 40) {
          p.y = -40 - Math.random() * 60;
          p.x = Math.random() * w;
        }
        if (p.x < -40) p.x = w + 20;
        if (p.x > w + 40) p.x = -20;
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const p of particles) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.opacity;
        const s = p.size;
        ctx.drawImage(p.img, -s / 2, -s / 2, s, s);
        ctx.restore();
      }
    };

    const loop = () => {
      update();
      draw();
      animId = requestAnimationFrame(loop);
    };

    const onMove = (e: MouseEvent | TouchEvent) => {
      if ('touches' in e) {
        const t = e.touches[0];
        if (!t) return;
        mouseRef.current = { x: t.clientX, y: t.clientY };
      } else {
        mouseRef.current = { x: e.clientX, y: e.clientY };
      }
    };
    const onLeave = () => {
      mouseRef.current = { x: -9999, y: -9999 };
    };

    resize();
    void init().then(() => {
      if (!cancelled) loop();
    });

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('mouseleave', onLeave);

    return () => {
      cancelled = true;
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, [season]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden />
    </div>
  );
}
