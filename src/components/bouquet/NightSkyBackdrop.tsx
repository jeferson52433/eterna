import React, { useMemo } from 'react';

interface NightSkyBackdropProps {
  /** Show the luminous moon disc in the upper corner */
  showMoon?: boolean;
  /** Number of twinkling star points (clamped for smooth mobile rendering) */
  starCount?: number;
  className?: string;
}

/**
 * Lightweight GPU-composited starry night sky & luminous crescent moon backdrop
 * used behind the gift box, blooming transition, and dedication stages.
 */
export function NightSkyBackdrop({
  showMoon = true,
  starCount = 58,
  className = '',
}: NightSkyBackdropProps) {
  const stars = useMemo(
    () =>
      Array.from({ length: starCount }, (_, i) => {
        // Deterministic pseudo-random placement so stars never jump on re-render
        const h1 = Math.sin(i * 12.9898) * 43758.5453;
        const h2 = Math.sin(i * 78.233) * 43758.5453;
        const h3 = Math.sin(i * 39.425) * 43758.5453;
        const r1 = h1 - Math.floor(h1);
        const r2 = h2 - Math.floor(h2);
        const r3 = h3 - Math.floor(h3);
        const isHero = i % 11 === 0;
        return {
          id: i,
          left: `${(r1 * 96 + 2).toFixed(2)}%`,
          top: `${(r2 * 82 + 2).toFixed(2)}%`,
          size: isHero ? 2.8 : 1.1 + r3 * 1.4,
          delay: `${(r3 * 4.2).toFixed(2)}s`,
          dur: `${(2.8 + r1 * 3.4).toFixed(2)}s`,
          tint: i % 5 === 0 ? '#FFF1D2' : i % 3 === 0 ? '#CFE0FF' : '#F6F4FF',
        };
      }),
    [starCount]
  );

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{
        background:
          'radial-gradient(ellipse at 50% 0%, #101736 0%, #070A18 52%, #04050D 100%)',
      }}
    >
      {/* Subtle nebula horizon glow */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2"
        style={{
          background:
            'radial-gradient(ellipse at 50% 100%, rgba(74, 21, 37, 0.30) 0%, rgba(28, 16, 42, 0.16) 45%, transparent 75%)',
        }}
      />

      {/* Twinkling starfield */}
      {stars.map((s) => (
        <span
          key={s.id}
          className="eterna-star absolute rounded-full"
          style={
            {
              left: s.left,
              top: s.top,
              width: `${s.size}px`,
              height: `${s.size}px`,
              backgroundColor: s.tint,
              boxShadow: s.size > 2 ? `0 0 8px ${s.tint}` : undefined,
              '--star-dur': s.dur,
              '--star-delay': s.delay,
            } as React.CSSProperties
          }
        />
      ))}

      {/* Luminous crescent-gibbous moon with atmospheric halo */}
      {showMoon && (
        <div className="absolute right-[9%] top-[8%] h-16 w-16 sm:right-[12%] sm:top-[10%] sm:h-24 sm:w-24">
          <div
            className="absolute -inset-8 rounded-full sm:-inset-12"
            style={{
              background:
                'radial-gradient(circle, rgba(188, 208, 245, 0.28) 0%, rgba(140, 165, 220, 0.10) 45%, transparent 72%)',
            }}
          />
          <div
            className="relative h-full w-full rounded-full"
            style={{
              background:
                'radial-gradient(circle at 68% 64%, #FFFBF0 0%, #EDE3CE 48%, #B9C4DA 82%, #7D8BA8 100%)',
              boxShadow: '0 0 28px rgba(226, 232, 248, 0.42)',
            }}
          >
            {/* Subtle crescent earthshine shading */}
            <div
              className="absolute left-[4%] top-[3%] h-[84%] w-[84%] rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 38% 36%, rgba(12, 17, 36, 0.62) 0%, rgba(12, 17, 36, 0.22) 55%, transparent 75%)',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
