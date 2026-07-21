'use client';

import type { SeasonTheme } from '@/lib/seasons';

/** Soft edge decorations (petals / crab / umbrella / maple / snow). */
export default function SeasonEdgeDecor({ theme }: { theme: SeasonTheme }) {
  const items = theme.edgeDecor.length ? theme.edgeDecor : theme.particles.slice(0, 2);
  if (!items.length) return null;

  const spots: Array<{
    top?: string;
    left?: string;
    right?: string;
    bottom?: string;
    rot: number;
    size: number;
    opacity: number;
  }> = [
    { top: '8%', left: '2%', rot: -18, size: 42, opacity: 0.55 },
    { top: '18%', right: '3%', rot: 22, size: 36, opacity: 0.5 },
    { bottom: '16%', left: '4%', rot: 12, size: 40, opacity: 0.45 },
    { bottom: '10%', right: '5%', rot: -14, size: 44, opacity: 0.5 },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
      {spots.map((s, i) => {
        const src = items[i % items.length];
        return (
          <div
            key={`${src}-${i}`}
            className="absolute animate-pulse"
            style={{
              top: s.top,
              left: s.left,
              right: s.right,
              bottom: s.bottom,
              width: s.size,
              height: s.size,
              opacity: s.opacity,
              transform: `rotate(${s.rot}deg)`,
              animationDuration: `${3.2 + i * 0.4}s`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="h-full w-full select-none" draggable={false} />
          </div>
        );
      })}

      {theme.id === 'summer' && (
        <div
          className="absolute inset-x-0 bottom-0 h-10 opacity-70"
          style={{
            background: 'linear-gradient(180deg, transparent, rgba(255, 236, 179, 0.55))',
          }}
        />
      )}
    </div>
  );
}
