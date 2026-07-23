import type { SeasonKey } from '../season/themes';

/* Vanilla Canvas 2D particle engine. Owns its own rAF loop and all mutable
   particle state as plain arrays — never React state. See team spec. */

type Kind = 'petal' | 'leaf' | 'maple' | 'sparkle' | 'snow' | 'rain';

interface P {
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  r: number;
  rot: number;
  spin: number;
  sway: number;
  swayPhase: number;
  swaySpeed: number;
  alpha: number;
  f: number; // fade-in factor 0..1
  img?: HTMLImageElement;
  // rain only
  len?: number;
  depth?: number;
  prevY?: number;
  // sparkle only
  pulse?: number;
  pulseSpeed?: number;
  color?: string;
}

interface Ground {
  x: number;
  y: number;
  img?: HTMLImageElement;
  rot: number;
  alpha: number;
  size: number;
  color: string;
}

interface Splash {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  vr: number;
  max: number;
  a: number;
}

interface Runoff {
  x: number;
  y: number;
  vy: number;
}

interface Part {
  r: number;
}

interface Snowman {
  x: number;
  parts: Part[];
  lift: number;
  falling: boolean;
  fallV: number;
}

interface Puff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  max: number;
}

interface Roll {
  x: number;
  y: number;
  r: number;
}

const IMAGES = {
  spring: ['/assets/sakura/petal-01.svg', '/assets/sakura/petal-02.svg', '/assets/sakura/blossom-02.svg'],
  summer: ['/assets/summer/leaf-01.svg', '/assets/summer/leaf-02.svg'],
  autumn: [
    '/assets/autumn/maple-01.svg',
    '/assets/autumn/kareha-01.svg',
    '/assets/autumn/ginkgo-01.svg',
    '/assets/autumn/kareha-02.svg',
  ],
  crystal: '/assets/winter/crystal-02.svg',
} as const;

const FALLBACK: Record<Kind, string> = {
  petal: '#FFB7C5',
  leaf: '#8FB65A',
  maple: '#F0863F',
  sparkle: '#FFDC82',
  snow: '#FFFFFF',
  rain: '#96AAD0',
};

const rnd = (a: number, b: number): number => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);

export class ParticleEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  private _w = 0;
  private _h = 0;
  private _dpr = 1;

  private _season: SeasonKey = 'spring';
  private _density = 1;
  private _scoop = false;
  private _reduce = false;

  private _ps: P[] = [];
  private _ghosts: P[] = [];
  private _ground: Ground[] = [];

  // winter state
  private _pack: number[] = [];
  private _snowmen: Snowman[] = [];
  private _puffs: Puff[] = [];
  private _roll: Roll | null = null;
  private _grab: Snowman | null = null;

  // tsuyu state
  private _splashes: Splash[] = [];
  private _ripples: Ripple[] = [];
  private _runoffs: Runoff[] = [];
  private _runoffTimer = 6;

  // pointer
  private _px = -9999;
  private _py = -9999;
  private _pmoved = -99999;

  // tool movement memory
  private _broomX = NaN;
  private _shovelX = NaN;

  // loop
  private _raf = 0;
  private _last = 0;
  private _lastTickAt = 0;
  private _hidden = false;
  private _watch: ReturnType<typeof setInterval> | null = null;

  private _imgCache = new Map<string, HTMLImageElement>();
  private _crystal?: HTMLImageElement;
  private _started = false;

  // bound listeners
  private _onResize = () => this._resize();
  private _onVis = () => this._visibility();
  private _onPMove = (e: PointerEvent) => this._movePointer(e.clientX, e.clientY);
  private _onPDown = (e: PointerEvent) => this._down(e.clientX, e.clientY);
  private _onPUp = () => this._up();

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('ParticleEngine: 2D context unavailable');
    this.canvas = canvas;
    this.ctx = ctx;

    if (typeof window !== 'undefined') {
      this._reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    this._preload();
    this._resize();
    this._attach();
    this._start();
  }

  /* ---------------- public API ---------------- */

  setSeason(season: SeasonKey, morph: boolean): void {
    const changed = season !== this._season;
    this._season = season;
    this.canvas.style.zIndex = season === 'tsuyu' || season === 'winter' ? '6' : '1';
    if (!changed && this._started) return;
    this._rebuild(morph && this._started);
  }

  setDensity(d: number): void {
    this._density = clamp(d, 0.2, 2);
    this._rebuild(false);
  }

  setScoopMode(on: boolean): void {
    this._scoop = on;
  }

  setPointer(x: number, y: number): void {
    this._movePointer(x, y);
  }

  resetSnow(): void {
    this._pack = new Array(this._pack.length).fill(0);
    this._snowmen = [];
    this._puffs = [];
    this._roll = null;
    this._grab = null;
  }

  destroy(): void {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = 0;
    if (this._watch) clearInterval(this._watch);
    this._watch = null;
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVis);
    window.removeEventListener('pointermove', this._onPMove);
    window.removeEventListener('pointerdown', this._onPDown);
    window.removeEventListener('pointerup', this._onPUp);
  }

  /* ---------------- setup ---------------- */

  private _preload(): void {
    const all = [...IMAGES.spring, ...IMAGES.summer, ...IMAGES.autumn, IMAGES.crystal];
    for (const src of all) {
      const img = new Image();
      img.src = src;
      this._imgCache.set(src, img);
    }
    this._crystal = this._imgCache.get(IMAGES.crystal);
  }

  private _imgs(list: readonly string[]): HTMLImageElement[] {
    const out: HTMLImageElement[] = [];
    for (const s of list) {
      const img = this._imgCache.get(s);
      if (img) out.push(img);
    }
    return out;
  }

  private _attach(): void {
    window.addEventListener('resize', this._onResize);
    document.addEventListener('visibilitychange', this._onVis);
    window.addEventListener('pointermove', this._onPMove, { passive: true });
    window.addEventListener('pointerdown', this._onPDown, { passive: true });
    window.addEventListener('pointerup', this._onPUp, { passive: true });
  }

  private _resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this._dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(w * this._dpr);
    this.canvas.height = Math.round(h * this._dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
    this._w = w;
    this._h = h;

    const cols = Math.max(1, Math.ceil(w / 12));
    if (this._pack.length !== cols) {
      const next = new Array(cols).fill(0);
      const n = Math.min(cols, this._pack.length);
      for (let i = 0; i < n; i++) next[i] = this._pack[i];
      this._pack = next;
    }
  }

  private _start(): void {
    this._last = typeof performance !== 'undefined' ? performance.now() : 0;
    this._lastTickAt = this._last;
    this._started = true;
    this._rebuild(false);
    this._raf = requestAnimationFrame(this._loop);
    this._watch = setInterval(() => {
      if (this._hidden) return;
      if (performance.now() - this._lastTickAt > 200) {
        if (this._raf) cancelAnimationFrame(this._raf);
        this._last = performance.now();
        this._raf = requestAnimationFrame(this._loop);
      }
    }, 33);
  }

  private _visibility(): void {
    if (document.hidden) {
      this._hidden = true;
      if (this._raf) cancelAnimationFrame(this._raf);
      this._raf = 0;
    } else {
      this._hidden = false;
      this._last = performance.now();
      if (!this._raf) this._raf = requestAnimationFrame(this._loop);
    }
  }

  /* ---------------- pointer / interaction ---------------- */

  private _movePointer(x: number, y: number): void {
    this._px = x;
    this._py = y;
    this._pmoved = performance.now();

    if (this._roll) {
      this._roll.x = x;
      const col = clamp(Math.floor(x / 12), 0, this._pack.length - 1);
      if (this._pack[col] > 3) {
        this._roll.r = Math.min(24, this._roll.r + 0.5);
        this._pack[col] = Math.max(0, this._pack[col] - 1.5);
      }
      this._roll.y = this._h - this._roll.r;
    }
    if (this._grab) {
      this._grab.x = x;
      this._grab.lift = Math.max(0, this._h - 40 - y);
    }
  }

  private _down(x: number, y: number): void {
    this._movePointer(x, y);
    if (this._season !== 'winter') return;

    if (this._scoop && y > this._h - 90) {
      this._roll = { x, y: this._h - 6, r: 6 };
      return;
    }
    const sm = this._hitSnowman(x, y);
    if (sm) {
      this._grab = sm;
      sm.falling = false;
      sm.fallV = 0;
    }
  }

  private _up(): void {
    if (this._roll) this._finishRoll();
    if (this._grab) this._releaseGrab();
  }

  private _finishRoll(): void {
    const roll = this._roll;
    this._roll = null;
    if (!roll || roll.r < 6) return;

    let target: Snowman | null = null;
    let best = 40;
    for (const sm of this._snowmen) {
      if (sm.parts.length >= 4) continue;
      const d = Math.abs(sm.x - roll.x);
      if (d < best) {
        best = d;
        target = sm;
      }
    }
    if (target) {
      const below = target.parts[target.parts.length - 1];
      target.parts.push({ r: Math.min(roll.r, below.r * 0.92) });
    } else if (this._snowmen.length < 5) {
      this._snowmen.push({ x: roll.x, parts: [{ r: roll.r }], lift: 0, falling: false, fallV: 0 });
    }
  }

  private _releaseGrab(): void {
    const sm = this._grab;
    this._grab = null;
    if (!sm) return;
    if (sm.x < 40 || sm.x > this._w - 40) {
      this._snowmen = this._snowmen.filter((s) => s !== sm);
      return;
    }
    if (sm.lift > 55) {
      this._shatter(sm);
      this._snowmen = this._snowmen.filter((s) => s !== sm);
      return;
    }
    sm.falling = true;
    sm.fallV = 0;
  }

  private _shatter(sm: Snowman): void {
    for (const c of this._partCenters(sm)) {
      const n = 6 + Math.floor(c.r / 2);
      for (let i = 0; i < n; i++) {
        const life = rnd(20, 40);
        this._puffs.push({
          x: c.x + rnd(-c.r, c.r),
          y: c.y + rnd(-c.r, c.r),
          vx: rnd(-2, 2),
          vy: rnd(-3, 0),
          r: rnd(2, 5),
          life,
          max: life,
        });
      }
    }
  }

  private _hitSnowman(x: number, y: number): Snowman | null {
    for (const sm of this._snowmen) {
      for (const c of this._partCenters(sm)) {
        const dx = x - c.x;
        const dy = y - c.y;
        if (dx * dx + dy * dy < c.r * c.r) return sm;
      }
    }
    return null;
  }

  private _partCenters(sm: Snowman): { x: number; y: number; r: number }[] {
    const out: { x: number; y: number; r: number }[] = [];
    let cy = this._h - sm.lift;
    for (const part of sm.parts) {
      cy -= part.r;
      out.push({ x: sm.x, y: cy, r: part.r });
      cy -= part.r;
    }
    return out;
  }

  /* ---------------- field building ---------------- */

  private _count(base: number): number {
    const mobile = this._w < 600 ? 0.62 : 1;
    const reduce = this._reduce ? 0.4 : 1;
    return Math.max(6, Math.round(base * mobile * this._density * reduce));
  }

  private _buildField(season: SeasonKey): P[] {
    switch (season) {
      case 'spring':
        return this._buildFalling('petal', this._count(38), this._imgs(IMAGES.spring), 13, 27, 0.7, 0.5, 1.4, true);
      case 'autumn':
        return this._buildFalling('maple', this._count(30), this._imgs(IMAGES.autumn), 16, 31, 1.0, 0.7, 1.8, true);
      case 'summer':
        return [
          ...this._buildFalling('leaf', this._count(18), this._imgs(IMAGES.summer), 15, 27, 0.9, 0.35, 1.0, false),
          ...this._buildSparkles(this._count(26)),
        ];
      case 'winter':
        return this._buildSnow(this._count(130));
      case 'tsuyu':
        return this._buildRain(this._count(120));
    }
  }

  private _buildFalling(
    kind: Kind,
    count: number,
    imgs: HTMLImageElement[],
    sizeMin: number,
    sizeMax: number,
    sway: number,
    vyMin: number,
    vyMax: number,
    spin: boolean,
  ): P[] {
    const out: P[] = [];
    for (let i = 0; i < count; i++) {
      out.push({
        kind,
        x: rnd(0, this._w),
        y: rnd(-this._h, this._h),
        vx: 0,
        vy: rnd(vyMin, vyMax),
        size: rnd(sizeMin, sizeMax),
        r: 0,
        rot: rnd(0, Math.PI * 2),
        spin: spin ? rnd(-0.03, 0.03) : 0,
        sway,
        swayPhase: rnd(0, Math.PI * 2),
        swaySpeed: rnd(0.01, 0.03),
        alpha: rnd(0.6, 1),
        f: 1,
        img: imgs.length ? imgs[Math.floor(Math.random() * imgs.length)] : undefined,
      });
    }
    return out;
  }

  private _buildSparkles(count: number): P[] {
    const out: P[] = [];
    for (let i = 0; i < count; i++) {
      out.push({
        kind: 'sparkle',
        x: rnd(0, this._w),
        y: rnd(0, this._h),
        vx: rnd(-0.2, 0.2),
        vy: rnd(-0.15, 0.15),
        size: 0,
        r: rnd(1, 2.6),
        rot: 0,
        spin: 0,
        sway: 0,
        swayPhase: 0,
        swaySpeed: 0,
        alpha: rnd(0.3, 0.9),
        f: 1,
        pulse: rnd(0, Math.PI * 2),
        pulseSpeed: rnd(0.02, 0.06),
        color: Math.random() < 0.5 ? '255,220,130' : '255,255,255',
      });
    }
    return out;
  }

  private _buildSnow(count: number): P[] {
    const out: P[] = [];
    for (let i = 0; i < count; i++) {
      const r = rnd(1.8, 5.4);
      const useImg = i % 13 === 12;
      out.push({
        kind: 'snow',
        x: rnd(0, this._w),
        y: rnd(-this._h, this._h),
        vx: rnd(-0.3, 0.3),
        vy: rnd(0.5, 1.5),
        size: r * 2.6,
        r,
        rot: rnd(0, Math.PI * 2),
        spin: useImg ? rnd(-0.02, 0.02) : 0,
        sway: rnd(0.3, 0.8),
        swayPhase: rnd(0, Math.PI * 2),
        swaySpeed: rnd(0.01, 0.02),
        alpha: rnd(0.7, 1),
        f: 1,
        img: useImg ? this._crystal : undefined,
      });
    }
    return out;
  }

  private _buildRain(count: number): P[] {
    const out: P[] = [];
    for (let i = 0; i < count; i++) {
      const depth = rnd(0, 4);
      const y = rnd(-this._h, this._h);
      out.push({
        kind: 'rain',
        x: rnd(0, this._w),
        y,
        vx: rnd(-2.2, -0.8),
        vy: 7 + rnd(0, 3) + depth,
        size: 0,
        r: 0,
        rot: 0,
        spin: 0,
        sway: 0,
        swayPhase: 0,
        swaySpeed: 0,
        alpha: 0.4 + (depth / 4) * 0.4,
        f: 1,
        len: 9 + rnd(0, 4) + depth,
        depth,
        prevY: y,
      });
    }
    return out;
  }

  private _rebuild(morph: boolean): void {
    const old = this._ps;
    const next = this._buildField(this._season);
    if (morph) {
      for (const p of next) p.f = 0;
      const n = Math.min(next.length, old.length);
      for (let i = 0; i < n; i++) {
        next[i].x = old[i].x;
        next[i].y = old[i].y;
      }
      this._ghosts = old.slice(0, 90).map((g) => ({ ...g }));
    } else {
      for (const p of next) p.f = 1;
    }
    this._ps = next;
    // ground piles only make sense within a season; clear on any rebuild
    if (this._season !== 'spring' && this._season !== 'autumn') this._ground = [];
  }

  /* ---------------- loop ---------------- */

  private _loop = (t: number): void => {
    this._raf = requestAnimationFrame(this._loop);
    let dt = (t - this._last) / 16.667;
    if (dt > 3) dt = 3;
    else if (dt < 0) dt = 1;
    this._last = t;
    this._lastTickAt = performance.now();
    try {
      this._tick(dt);
    } catch (err) {
      console.error('[ParticleEngine] tick error', err);
    }
  };

  private _tick(dt: number): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this._w, this._h);

    switch (this._season) {
      case 'spring':
      case 'autumn':
        this._updateFalling(dt);
        this._broom(dt);
        this._drawGround();
        this._drawParticles(dt);
        break;
      case 'summer':
        this._updateSummer(dt);
        this._drawParticles(dt);
        break;
      case 'winter':
        this._updateSnowSim(dt);
        this._drawSnowSurface();
        this._drawSnowmen(dt);
        this._drawRoll();
        this._drawPuffs(dt);
        this._drawParticles(dt);
        break;
      case 'tsuyu':
        this._updateRain(dt);
        this._drawTsuyu(dt);
        break;
    }

    this._updateGhosts(dt);
    this._drawGhosts();
  }

  private _pointerActive(): boolean {
    return performance.now() - this._pmoved < 900;
  }

  private _repulse(p: P, str: number, dt: number): void {
    if (!this._pointerActive()) return;
    const R = 115;
    const dx = p.x - this._px;
    const dy = p.y - this._py;
    const d = Math.hypot(dx, dy);
    if (d <= 0 || d >= R) return;
    const push = (1 - d / R) * str * dt;
    p.x += (dx / d) * push;
    p.y += (dy / d) * push;
    if (p.spin) p.rot += (1 - d / R) * 0.3 * dt;
  }

  /* ---------------- spring / autumn / summer leaves ---------------- */

  private _updateFalling(dt: number): void {
    const cap = this._season === 'spring' ? 20 : 40;
    const groundY = this._h - 12;
    for (const p of this._ps) {
      p.f = Math.min(1, p.f + 0.028 * dt);
      p.swayPhase += p.swaySpeed * dt;
      p.x += (p.vx + Math.sin(p.swayPhase) * p.sway) * dt;
      p.y += p.vy * dt;
      if (p.spin) p.rot += p.spin * dt;
      this._repulse(p, 2.6, dt);

      if (p.alpha <= 0) {
        this._respawnTop(p);
        continue;
      }
      if (p.y >= groundY) {
        if (this._ground.length < cap) {
          this._ground.push({
            x: p.x,
            y: rnd(this._h - 14, this._h - 4),
            img: p.img,
            rot: p.rot,
            alpha: p.alpha * 0.9,
            size: p.size,
            color: FALLBACK[p.kind],
          });
        }
        this._respawnTop(p);
        continue;
      }
      this._wrapX(p);
    }
  }

  private _updateSummer(dt: number): void {
    for (const p of this._ps) {
      p.f = Math.min(1, p.f + 0.028 * dt);
      if (p.kind === 'sparkle') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.pulse = (p.pulse ?? 0) + (p.pulseSpeed ?? 0.03) * dt;
        this._repulse(p, 2.4, dt);
        this._wrap(p);
      } else {
        p.swayPhase += p.swaySpeed * dt;
        p.x += (p.vx + Math.sin(p.swayPhase) * p.sway) * dt;
        p.y += p.vy * dt;
        this._repulse(p, 2.6, dt);
        if (p.y > this._h + p.size) this._respawnTop(p);
        else this._wrapX(p);
      }
    }
  }

  private _respawnTop(p: P): void {
    p.y = -rnd(10, this._h * 0.4);
    p.x = rnd(0, this._w);
    p.alpha = rnd(0.6, 1);
    p.f = 1;
  }

  private _wrapX(p: P): void {
    const m = p.size || 20;
    if (p.x < -m) p.x = this._w + m;
    else if (p.x > this._w + m) p.x = -m;
  }

  private _wrap(p: P): void {
    const m = p.size || p.r || 6;
    if (p.x < -m) p.x = this._w + m;
    else if (p.x > this._w + m) p.x = -m;
    if (p.y < -m) p.y = this._h + m;
    else if (p.y > this._h + m) p.y = -m;
  }

  private _broom(dt: number): void {
    const rect = this._rect('gg-broom');
    if (!rect) {
      this._broomX = NaN;
      return;
    }
    const cx = rect.left + rect.width / 2;
    const bottom = rect.top + rect.height;
    const prev = this._broomX;
    this._broomX = cx;
    if (bottom <= this._h - 120) return;
    if (Number.isNaN(prev)) return;
    const move = cx - prev;
    if (Math.abs(move) <= 2) return;
    const dir = Math.sign(move) || 1;
    const R = 54;

    for (const p of this._ps) {
      if (p.kind === 'sparkle') continue;
      const dx = p.x - cx;
      if (Math.abs(dx) > R || Math.abs(p.y - bottom) > R) continue;
      p.vx = dir * Math.min(9, 2.5 + Math.abs(dx) * 0.22);
      p.vy = -rnd(0.6, 1.8);
      p.alpha -= 0.03 * dt;
    }

    // sweep accumulated ground piles into motion
    const kept: Ground[] = [];
    for (const g of this._ground) {
      const dx = g.x - cx;
      if (Math.abs(dx) <= R && Math.abs(g.y - bottom) <= R + 40) {
        this._ps.push({
          kind: this._season === 'spring' ? 'petal' : 'maple',
          x: g.x,
          y: g.y,
          vx: dir * Math.min(9, 2.5 + Math.abs(dx) * 0.22),
          vy: -rnd(0.6, 1.8),
          size: g.size,
          r: 0,
          rot: g.rot,
          spin: rnd(-0.05, 0.05),
          sway: 0.4,
          swayPhase: rnd(0, Math.PI * 2),
          swaySpeed: 0.02,
          alpha: g.alpha,
          f: 1,
          img: g.img,
        });
      } else {
        kept.push(g);
      }
    }
    this._ground = kept;
  }

  private _drawGround(): void {
    const ctx = this.ctx;
    for (const g of this._ground) {
      const img = g.img;
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = g.alpha;
        ctx.translate(g.x, g.y);
        ctx.rotate(g.rot);
        ctx.drawImage(img, -g.size / 2, -g.size / 2, g.size, g.size);
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = g.alpha;
        ctx.fillStyle = g.color;
        ctx.beginPath();
        ctx.ellipse(g.x, g.y, g.size * 0.45, g.size * 0.3, g.rot, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ---------------- winter ---------------- */

  private _updateSnowSim(dt: number): void {
    const pack = this._pack;
    const cols = pack.length;

    for (const p of this._ps) {
      p.f = Math.min(1, p.f + 0.028 * dt);
      p.swayPhase += p.swaySpeed * dt;
      p.x += (p.vx + Math.sin(p.swayPhase) * p.sway) * dt;
      p.y += p.vy * dt;
      if (p.spin) p.rot += p.spin * dt;
      this._repulse(p, 2.2, dt);

      const col = clamp(Math.floor(p.x / 12), 0, cols - 1);
      const surfaceY = this._h - pack[col];
      if (p.y >= surfaceY) {
        pack[col] = Math.min(56, pack[col] + p.r * 1.1);
        if (col > 0) pack[col - 1] = Math.min(56, pack[col - 1] + p.r * 0.5);
        if (col < cols - 1) pack[col + 1] = Math.min(56, pack[col + 1] + p.r * 0.5);
        this._respawnTop(p);
        continue;
      }
      this._wrapX(p);
    }

    // slope relaxation
    for (let c = 0; c < cols - 1; c++) {
      const diff = pack[c] - pack[c + 1];
      if (Math.abs(diff) > 5) {
        const t = 0.06 * diff * dt;
        pack[c] -= t;
        pack[c + 1] += t;
      }
    }

    this._shovel(dt);

    // snowmen fall settle
    for (const sm of this._snowmen) {
      if (sm.falling) {
        sm.fallV += 0.5 * dt;
        sm.lift -= sm.fallV * dt;
        if (sm.lift <= 0) {
          sm.lift = 0;
          sm.falling = false;
          sm.fallV = 0;
        }
      }
    }
  }

  private _shovel(dt: number): void {
    const rect = this._rect('gg-shovel');
    if (!rect) {
      this._shovelX = NaN;
      return;
    }
    const cx = rect.left + rect.width / 2;
    const bottom = rect.top + rect.height;
    const prev = this._shovelX;
    this._shovelX = cx;
    if (bottom <= this._h - 130) return;
    if (Number.isNaN(prev)) return;
    const move = cx - prev;
    if (Math.abs(move) < 1) return;
    const dir = move > 0 ? 1 : -1;

    const cols = this._pack.length;
    const left = clamp(Math.floor((rect.left) / 12), 0, cols - 1);
    const right = clamp(Math.floor((rect.left + rect.width) / 12), 0, cols - 1);
    const amt = Math.min(8, Math.abs(move) * 0.4) * dt;
    for (let c = left; c <= right; c++) {
      const take = Math.min(this._pack[c], amt);
      this._pack[c] -= take;
      const dest = clamp(c + dir, 0, cols - 1);
      this._pack[dest] = Math.min(56, this._pack[dest] + take);
    }
  }

  private _drawSnowSurface(): void {
    const pack = this._pack;
    const cols = pack.length;
    let any = false;
    for (let c = 0; c < cols; c++) {
      if (pack[c] > 0.5) {
        any = true;
        break;
      }
    }
    if (!any) return;

    const ctx = this.ctx;
    const pts: { x: number; y: number }[] = [];
    for (let c = 0; c < cols; c++) pts.push({ x: c * 12 + 6, y: this._h - pack[c] });

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, this._h);
    ctx.lineTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      const xc = (pts[i - 1].x + pts[i].x) / 2;
      const yc = (pts[i - 1].y + pts[i].y) / 2;
      ctx.quadraticCurveTo(pts[i - 1].x, pts[i - 1].y, xc, yc);
    }
    const lastPt = pts[pts.length - 1];
    ctx.lineTo(lastPt.x, lastPt.y);
    ctx.lineTo(this._w, this._h);
    ctx.closePath();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,202,238,0.7)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  private _drawSnowmen(dt: number): void {
    const ctx = this.ctx;
    for (const sm of this._snowmen) {
      const centers = this._partCenters(sm);
      for (let i = 0; i < centers.length; i++) {
        const c = centers[i];
        ctx.save();
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = 'rgba(160,202,238,0.8)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        // shine arc top-left
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r * 0.72, Math.PI * 0.9, Math.PI * 1.35);
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();

        const isTop = i === centers.length - 1;
        if (isTop && centers.length >= 2) this._drawFace(c.x, c.y, c.r);
      }
    }
    void dt;
  }

  private _drawFace(x: number, y: number, r: number): void {
    const ctx = this.ctx;
    ctx.save();
    // eyes
    ctx.fillStyle = '#26313A';
    ctx.beginPath();
    ctx.arc(x - r * 0.35, y - r * 0.15, r * 0.11, 0, Math.PI * 2);
    ctx.arc(x + r * 0.35, y - r * 0.15, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
    // nose
    ctx.fillStyle = '#F0863F';
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.05);
    ctx.lineTo(x + r * 0.55, y + r * 0.12);
    ctx.lineTo(x, y + r * 0.22);
    ctx.closePath();
    ctx.fill();
    // arms
    ctx.strokeStyle = '#8A5A34';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.lineTo(x - r * 1.9, y - r * 0.4);
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + r * 1.9, y - r * 0.4);
    ctx.stroke();
    ctx.restore();
  }

  private _drawRoll(): void {
    const roll = this._roll;
    if (!roll) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.arc(roll.x, roll.y, roll.r, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,202,238,0.8)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  private _drawPuffs(dt: number): void {
    const ctx = this.ctx;
    const kept: Puff[] = [];
    for (const pf of this._puffs) {
      pf.vy += 0.22 * dt;
      pf.x += pf.vx * dt;
      pf.y += pf.vy * dt;
      pf.life -= dt;
      if (pf.life <= 0) continue;
      kept.push(pf);
      ctx.save();
      ctx.globalAlpha = clamp(pf.life / pf.max, 0, 1);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(pf.x, pf.y, pf.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    this._puffs = kept;
  }

  /* ---------------- tsuyu ---------------- */

  private _updateRain(dt: number): void {
    const rect = this._rect('gg-umb');
    let cx = 0;
    let halfW = 0;
    let apexY = 0;
    let rimY = 0;
    const hasUmb = !!rect;
    if (rect) {
      cx = rect.left + rect.width / 2;
      halfW = rect.width * 0.46;
      apexY = rect.top + rect.height * 0.1;
      rimY = rect.top + rect.height * 0.46;
    }
    const groundY = this._h - 6;

    for (const p of this._ps) {
      p.f = Math.min(1, p.f + 0.028 * dt);
      p.prevY = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (hasUmb && halfW > 0) {
        const tX = (p.x - cx) / halfW;
        if (tX > -1 && tX < 1) {
          const surf = apexY + (rimY - apexY) * tX * tX;
          if ((p.prevY ?? p.y) < surf && p.y >= surf) {
            if (!this._reduce) this._splashAt(p.x, surf);
            this._respawnRain(p);
            continue;
          }
        }
      }

      if (p.y > groundY) {
        if (!this._reduce && Math.random() < 0.5) {
          this._ripples.push({ x: p.x, y: groundY, r: 1, vr: 0.8, max: rnd(7, 13), a: 0.4 });
        }
        this._respawnRain(p);
        continue;
      }

      if (p.x < -20) p.x = this._w + 20;
      else if (p.x > this._w + 20) p.x = -20;
    }

    if (!this._reduce && hasUmb && halfW > 0) this._runoff(dt, cx, halfW, rimY);
    this._stepSplashes(dt);
    this._stepRipples(dt);
    this._stepRunoffs(dt, groundY);
  }

  private _respawnRain(p: P): void {
    const depth = rnd(0, 4);
    p.y = -rnd(10, this._h * 0.5);
    p.x = rnd(0, this._w);
    p.prevY = p.y;
    p.depth = depth;
    p.len = 9 + rnd(0, 4) + depth;
    p.vy = 7 + rnd(0, 3) + depth;
    p.vx = rnd(-2.2, -0.8);
    p.alpha = 0.4 + (depth / 4) * 0.4;
    p.f = 1;
  }

  private _splashAt(x: number, y: number): void {
    const n = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + rnd(-0.85, 0.85);
      const sp = rnd(1.2, 2.9);
      const life = rnd(9, 16);
      this._splashes.push({
        x,
        y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        life,
        max: life,
      });
    }
    this._ripples.push({ x, y, r: 1, vr: 0.8, max: rnd(7, 13), a: 0.4 });
  }

  private _runoff(dt: number, cx: number, halfW: number, rimY: number): void {
    this._runoffTimer -= dt;
    if (this._runoffTimer <= 0) {
      const side = Math.random() < 0.5 ? -1 : 1;
      this._runoffs.push({ x: cx + side * halfW * 0.9, y: rimY, vy: 0.4 });
      this._runoffTimer = rnd(3, 9);
    }
  }

  private _stepSplashes(dt: number): void {
    const kept: Splash[] = [];
    for (const s of this._splashes) {
      s.vy += 0.26 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life > 0) kept.push(s);
    }
    this._splashes = kept;
  }

  private _stepRipples(dt: number): void {
    const kept: Ripple[] = [];
    for (const r of this._ripples) {
      r.r += r.vr * dt;
      r.a -= 0.012 * dt;
      if (r.a > 0 && r.r < r.max) kept.push(r);
    }
    this._ripples = kept;
  }

  private _stepRunoffs(dt: number, groundY: number): void {
    const kept: Runoff[] = [];
    for (const r of this._runoffs) {
      r.vy += 0.06 * dt;
      r.y += r.vy * dt;
      if (r.y >= groundY) {
        if (!this._reduce) this._ripples.push({ x: r.x, y: groundY, r: 1, vr: 0.8, max: rnd(7, 13), a: 0.4 });
        continue;
      }
      kept.push(r);
    }
    this._runoffs = kept;
  }

  private _drawTsuyu(dt: number): void {
    const ctx = this.ctx;

    // ripples (ground, behind)
    for (const r of this._ripples) {
      ctx.save();
      ctx.strokeStyle = `rgba(150,175,212,${clamp(r.a, 0, 1)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // rain streaks
    for (const p of this._ps) {
      const len = p.len ?? 10;
      const sp = Math.hypot(p.vx, p.vy) || 1;
      const ux = p.vx / sp;
      const uy = p.vy / sp;
      const a = clamp(p.alpha * p.f, 0, 1);
      ctx.save();
      ctx.strokeStyle = `rgba(150,170,208,${a})`;
      ctx.lineWidth = 1 + (p.depth ?? 0) / 4;
      ctx.beginPath();
      ctx.moveTo(p.x - ux * len, p.y - uy * len);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.restore();
    }

    // splashes
    for (const s of this._splashes) {
      const a = clamp(s.life / s.max, 0, 1);
      ctx.save();
      ctx.strokeStyle = `rgba(175,195,225,${a})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(s.x - s.vx * 1.5, s.y - s.vy * 1.5);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
      ctx.restore();
    }

    // run-off drops
    for (const r of this._runoffs) {
      ctx.save();
      ctx.strokeStyle = 'rgba(150,172,210,0.6)';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y - 5);
      ctx.lineTo(r.x, r.y);
      ctx.stroke();
      ctx.restore();
    }
    void dt;
  }

  /* ---------------- shared drawing ---------------- */

  private _drawParticles(dt: number): void {
    const ctx = this.ctx;
    for (const p of this._ps) {
      const eff = clamp(p.alpha * p.f, 0, 1);
      if (eff <= 0) continue;

      if (p.kind === 'sparkle') {
        const pulse = 0.5 + 0.5 * Math.sin(p.pulse ?? 0);
        const a = clamp(eff * pulse, 0, 1);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = `rgba(${p.color ?? '255,255,255'},1)`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = a * 0.3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }

      if (p.kind === 'snow' && !p.img) {
        ctx.save();
        ctx.globalAlpha = eff;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }

      const img = p.img;
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = eff;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.drawImage(img, -p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = eff;
        ctx.fillStyle = FALLBACK[p.kind];
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, (p.size || p.r * 2) * 0.45, (p.size || p.r * 2) * 0.3, p.rot, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    void dt;
  }

  private _updateGhosts(dt: number): void {
    const kept: P[] = [];
    for (const g of this._ghosts) {
      if (g.kind === 'rain') {
        g.x += g.vx * dt;
        g.y += g.vy * dt;
      } else {
        g.swayPhase += g.swaySpeed * dt;
        g.x += (g.vx + Math.sin(g.swayPhase) * g.sway) * dt;
        g.y += g.vy * dt;
        if (g.spin) g.rot += g.spin * dt;
      }
      g.alpha -= 0.038 * dt;
      if (g.alpha > 0) kept.push(g);
    }
    this._ghosts = kept;
  }

  private _drawGhosts(): void {
    const ctx = this.ctx;
    for (const g of this._ghosts) {
      const a = clamp(g.alpha, 0, 1);
      const img = g.img;
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(g.x, g.y);
        ctx.rotate(g.rot);
        ctx.drawImage(img, -g.size / 2, -g.size / 2, g.size, g.size);
        ctx.restore();
      } else if (g.len !== undefined) {
        const sp = Math.hypot(g.vx, g.vy) || 1;
        const ux = g.vx / sp;
        const uy = g.vy / sp;
        ctx.save();
        ctx.strokeStyle = `rgba(150,170,208,${a})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(g.x - ux * g.len, g.y - uy * g.len);
        ctx.lineTo(g.x, g.y);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = g.kind === 'snow' || g.kind === 'sparkle' ? '#FFFFFF' : FALLBACK[g.kind];
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r || (g.size || 12) * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }

  private _rect(id: string): DOMRect | null {
    const el = document.getElementById(id);
    return el ? el.getBoundingClientRect() : null;
  }
}

export default ParticleEngine;
