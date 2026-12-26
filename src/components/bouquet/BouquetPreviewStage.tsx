import React, { useEffect, useMemo, useState } from 'react';
import { getBouquetById } from '../../data/bouquets';
import { useLocale } from '../../context/LocaleContext';
import {
  BackgroundThemeId,
  BouquetId,
  ColorHarmonyId,
  CustomBouquetDesign,
  RibbonStyleId,
  VisualEffectId,
  WrappingStyleId,
} from '../../types/eterna';
import { isHologramReady, resolveBouquetRenderMode } from './ThreeBouquetAdapter';
import { Bouquet3DViewer } from './three/Bouquet3DViewer';

interface BouquetPreviewStageProps {
  bouquetId: BouquetId;
  colorHarmony: ColorHarmonyId;
  wrappingStyle: WrappingStyleId;
  ribbonStyle: RibbonStyleId;
  backgroundTheme: BackgroundThemeId;
  visualEffect: VisualEffectId;
  alt: string;
  caption?: string;
  ribbonLabel?: string;
  wrappingLabel?: string;
  dedication?: string;
  recipientName?: string;
  compact?: boolean;
  customBouquet?: CustomBouquetDesign | null;
  defaultMode?: '3d' | 'photo';
  showModeToggle?: boolean;
  bloomProgress?: number;
  heroReveal?: boolean;
  minimalChrome?: boolean;
  viewer3dLabel?: string;
  viewerPhotoLabel?: string;
  viewerHint?: string;
  className?: string;
}

const BG_THEMES: Record<BackgroundThemeId, string> = {
  'obsidian-velvet': 'from-[#070B1A] via-[#0B0D1D] to-[#05060F]',
  'burgundy-noir': 'from-[#180D24] via-[#14070D] to-[#07050D]',
  'champagne-dusk': 'from-[#141425] via-[#130C09] to-[#06060D]',
  'rose-shadow': 'from-[#161028] via-[#140B10] to-[#07050F]',
};

const COLOR_FILTERS: Record<ColorHarmonyId, { css: string; wash: string }> = {
  signature: { css: 'contrast(1.01) saturate(0.94) brightness(0.96)', wash: 'transparent' },
  'velvet-crimson': { css: 'contrast(1.03) saturate(0.96) brightness(0.94)', wash: 'rgba(82, 26, 36, 0.14)' },
  'blush-rose': { css: 'brightness(0.96) saturate(0.86)', wash: 'rgba(202, 166, 174, 0.12)' },
  'warm-ivory': { css: 'brightness(0.94) saturate(0.68) contrast(0.99)', wash: 'rgba(218, 204, 184, 0.14)' },
  'champagne-gold': { css: 'sepia(0.10) contrast(1.01) saturate(0.86) brightness(0.95)', wash: 'rgba(196, 172, 136, 0.12)' },
};

const WRAPPING_FRAMES: Record<WrappingStyleId, { border: string; innerGlow: string }> = {
  'obsidian-linen': { border: 'border-[#2E262A]', innerGlow: 'rgba(255,255,255,0.03)' },
  'warm-ivory-silk': { border: 'border-[#E8DFD3]/45', innerGlow: 'rgba(245,239,232,0.08)' },
  'blush-couture': { border: 'border-[#E3A5B5]/45', innerGlow: 'rgba(227,165,181,0.09)' },
  'espresso-velvet': { border: 'border-[#734C38]/55', innerGlow: 'rgba(184,147,95,0.08)' },
};

const RIBBON_ACCENTS: Record<RibbonStyleId, string> = {
  'champagne-satin': '#D4AF7A',
  'soft-rose-silk': '#E3A5B5',
  'deep-burgundy': '#7D2236',
  'ivory-organza': '#F0E7DC',
};

export function BouquetPreviewStage({
  bouquetId,
  colorHarmony,
  wrappingStyle,
  ribbonStyle,
  backgroundTheme,
  visualEffect,
  alt,
  caption,
  ribbonLabel,
  wrappingLabel,
  dedication,
  recipientName,
  compact = false,
  customBouquet = null,
  showModeToggle = true,
  bloomProgress = 1,
  heroReveal = false,
  minimalChrome = false,
  viewer3dLabel,
  viewerPhotoLabel,
  viewerHint = 'Drag to rotate · Pinch or scroll to zoom',
  className = '',
}: BouquetPreviewStageProps) {
  const { t } = useLocale();
  const template = getBouquetById(bouquetId);
  const hologramAvailable = isHologramReady(bouquetId);
  const renderMode = resolveBouquetRenderMode(template);

  const [viewMode, setViewMode] = useState<'3d' | 'photo'>(
    !compact && hologramAvailable ? '3d' : 'photo'
  );
  const [imgFailed, setImgFailed] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setViewMode(!compact && hologramAvailable ? '3d' : 'photo');
  }, [bouquetId, compact, hologramAvailable]);

  useEffect(() => {
    setImgFailed(false);
  }, [bouquetId]);

  const petals = useMemo(
    () =>
      Array.from({ length: 14 }, (_, idx) => ({
        id: idx,
        left: `${6 + ((idx * 7.6) % 88)}%`,
        drift: `${(idx % 2 === 0 ? 1 : -1) * (18 + (idx % 5) * 14)}px`,
        rot: `${160 + idx * 32}deg`,
        dur: `${10 + (idx % 5) * 2.2}s`,
        delay: `${-(idx * 1.1)}s`,
        size: idx % 3 === 0 ? 11 : 8,
        color: idx % 3 === 0 ? '#E3A5B5' : idx % 3 === 1 ? '#D4AF7A' : '#8C2438',
      })),
    []
  );

  const shimmers = useMemo(
    () =>
      Array.from({ length: 18 }, (_, idx) => ({
        id: idx,
        left: `${10 + ((idx * 13) % 80)}%`,
        top: `${12 + ((idx * 17) % 74)}%`,
        dx: `${(idx % 2 === 0 ? 1 : -1) * (8 + (idx % 4) * 6)}px`,
        dy: `-${12 + (idx % 4) * 8}px`,
        dur: `${4 + (idx % 4) * 1.4}s`,
        delay: `${-(idx * 0.7)}s`,
      })),
    []
  );

  if (hologramAvailable && viewMode === '3d' && !compact) {
    return (
      <div data-render-mode={renderMode} className={`relative ${className}`}>
        <Bouquet3DViewer
          bouquetId={bouquetId}
          colorHarmony={colorHarmony}
          wrappingStyle={wrappingStyle}
          ribbonStyle={ribbonStyle}
          backgroundTheme={backgroundTheme}
          visualEffect={visualEffect}
          customBouquet={customBouquet}
          bloomProgress={bloomProgress}
          heroReveal={heroReveal}
          minimalChrome={minimalChrome}
          showPhotoToggle={showModeToggle}
          onSwitchToPhoto={() => setViewMode('photo')}
          caption={caption || viewer3dLabel || alt}
          hintLabel={viewerHint}
          className="h-full w-full"
        />
      </div>
    );
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compact) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 4, y: px * 4 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const bgClass = BG_THEMES[backgroundTheme] ?? BG_THEMES['obsidian-velvet'];
  const filterSpec = COLOR_FILTERS[colorHarmony] ?? COLOR_FILTERS.signature;
  const wrapFrame = WRAPPING_FRAMES[wrappingStyle] ?? WRAPPING_FRAMES['obsidian-linen'];
  const ribbonColor = RIBBON_ACCENTS[ribbonStyle] ?? RIBBON_ACCENTS['champagne-satin'];

  return (
    <div
      data-render-mode="studio-image"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      className={`relative overflow-hidden bg-gradient-to-b ${bgClass} border ${wrapFrame.border} transition-colors duration-500 ${className}`}
    >
      {/* Always-visible segmented buttons: 3D / Foto */}
      {!compact && showModeToggle && hologramAvailable && !minimalChrome && (
        <div
          role="group"
          aria-label={alt}
          className="absolute right-3 top-3 z-20 inline-flex border border-[#F5EFE8]/25 bg-[#060813]/92 p-0.5"
        >
          <button
            type="button"
            onClick={() => setViewMode('3d')}
            aria-pressed="false"
            className="min-h-[30px] px-3 text-[11px] font-medium text-[#E8DFD3] transition-colors hover:text-[#F5EFE8]"
          >
            {t.viewer.mode3d}
          </button>
          <button
            type="button"
            aria-pressed="true"
            className="min-h-[30px] bg-[#D4AF7A] px-3 text-[11px] font-medium text-[#0A0608]"
          >
            {t.viewer.modePhoto}
          </button>
        </div>
      )}

      {/* Subtle atmospheric glow for Candlelight Glow */}
      {visualEffect === 'candle-glow' && (
        <div
          aria-hidden="true"
          className="eterna-candle pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 62%, rgba(212,175,122,0.22) 0%, rgba(140,36,56,0.12) 38%, transparent 72%)',
          }}
        />
      )}

      {/* Wrapping subtle edge frame sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 border transition-colors duration-500"
        style={{ borderColor: wrapFrame.innerGlow }}
      />

      {/* Bouquet visual container with compositor-only hover tilt */}
      <div
        className="relative h-full w-full transition-transform duration-300 ease-out"
        style={{
          transform: compact
            ? undefined
            : `perspective(1200px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        {!imgFailed ? (
          <img
            src={template.imageUrl}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center transition-[filter] duration-500"
            style={{ filter: filterSpec.css }}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#060813] p-8 text-center">
            <span className="font-serif text-3xl text-[#D4AF7A]">ETERNA</span>
            <p className="mt-2 text-sm text-[#C4B3A8]">{alt}</p>
          </div>
        )}

        {/* Color harmony atmospheric wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-colors duration-500 mix-blend-soft-light"
          style={{ backgroundColor: filterSpec.wash }}
        />

        {/* Measured bottom scrim for legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0608]/90 via-[#0A0608]/20 to-transparent"
        />

        {/* Falling Petals Effect */}
        {visualEffect === 'falling-petals' && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {petals.map((p) => (
              <span
                key={p.id}
                className="eterna-petal absolute top-0 rounded-full opacity-0"
                style={
                  {
                    left: p.left,
                    width: `${p.size}px`,
                    height: `${Math.round(p.size * 1.35)}px`,
                    backgroundColor: p.color,
                    borderRadius: '60% 40% 65% 35% / 55% 65% 35% 45%',
                    '--petal-drift': p.drift,
                    '--petal-rot': p.rot,
                    '--petal-dur': p.dur,
                    '--petal-delay': p.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        {/* Golden Shimmer Effect */}
        {visualEffect === 'golden-shimmer' && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {shimmers.map((s) => (
              <span
                key={s.id}
                className="eterna-shimmer absolute h-1.5 w-1.5 rounded-full bg-[#D4AF7A]"
                style={
                  {
                    left: s.left,
                    top: s.top,
                    boxShadow: '0 0 10px rgba(212,175,122,0.85)',
                    '--dx': s.dx,
                    '--dy': s.dy,
                    '--shimmer-dur': s.dur,
                    '--shimmer-delay': s.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        {/* Subtle ribbon accent rule & live metadata caption */}
        {!minimalChrome && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 sm:p-6">
            {(recipientName || dedication) && (
              <div className="mb-3 max-w-md">
                {recipientName && (
                  <p className="font-serif text-xl italic text-[#F5EFE8] sm:text-2xl">
                    {recipientName}
                  </p>
                )}
                {dedication && (
                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#E8DFD3]">
                    “{dedication}”
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F5EFE8]/15 pt-3 text-xs text-[#C4B3A8]">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block h-2 w-6"
                  style={{ backgroundColor: ribbonColor }}
                />
                {wrappingLabel && <span>{wrappingLabel}</span>}
                {wrappingLabel && ribbonLabel && <span aria-hidden="true">·</span>}
                {ribbonLabel && <span>{ribbonLabel}</span>}
              </div>
              {(caption || viewerPhotoLabel) && (
                <span className="text-[#C4B3A8]/85">{caption || viewerPhotoLabel}</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
