'use client';

import { useEffect, useRef } from 'react';
import type { SeasonKey } from '@/lib/season/themes';

type Props = {
  season: SeasonKey;
  density: number;
};

let engineModule: typeof import('@/lib/particles/engine') | null = null;

export default function ParticleCanvas({ season, density }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<InstanceType<typeof import('@/lib/particles/engine').ParticleEngine> | null>(null);
  const seasonRef = useRef(season);
  const densityRef = useRef(density);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let destroyed = false;

    (async () => {
      if (!engineModule) {
        engineModule = await import('@/lib/particles/engine');
      }
      if (destroyed) return;
      const eng = new engineModule.ParticleEngine(canvas);
      eng.setSeason(seasonRef.current, false);
      eng.setDensity(densityRef.current);
      engineRef.current = eng;
    })();

    return () => {
      destroyed = true;
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    seasonRef.current = season;
    const eng = engineRef.current;
    if (eng) eng.setSeason(season, true);
  }, [season]);

  useEffect(() => {
    densityRef.current = density;
    const eng = engineRef.current;
    if (eng) eng.setDensity(density);
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        display: 'block',
        zIndex: 1,
      }}
    />
  );
}
