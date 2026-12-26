import React from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../../context/LocaleContext';
import { BouquetTemplate } from '../../types/eterna';
import { Bouquet3DViewer } from './three/Bouquet3DViewer';

interface BouquetCardStageProps {
  bouquet: BouquetTemplate;
  is3d: boolean;
  onSelectMode: (mode: '3d' | 'photo') => void;
  className?: string;
}

/**
 * Reusable bouquet card stage with always-visible "3D" and "Foto" segmented buttons
 * allowing seamless two-way switching on every catalog and home bouquet card.
 */
export function BouquetCardStage({
  bouquet,
  is3d,
  onSelectMode,
  className = '',
}: BouquetCardStageProps) {
  const { t } = useLocale();
  const copy = t.bouquets[bouquet.id];

  return (
    <div
      className={`relative overflow-hidden border border-[#F5EFE8]/10 bg-[#070A16] ${className}`}
    >
      {/* Always-visible segmented buttons: 3D / Foto */}
      <div
        role="group"
        aria-label={copy.name}
        className="absolute right-2.5 top-2.5 z-20 inline-flex border border-[#F5EFE8]/25 bg-[#060813]/92 p-0.5"
      >
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onSelectMode('3d');
          }}
          aria-pressed={is3d}
          className={`min-h-[30px] px-3 text-[11px] font-medium transition-colors ${
            is3d
              ? 'bg-[#D4AF7A] text-[#0A0608]'
              : 'text-[#E8DFD3] hover:text-[#F5EFE8]'
          }`}
        >
          {t.viewer.mode3d}
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onSelectMode('photo');
          }}
          aria-pressed={!is3d}
          className={`min-h-[30px] px-3 text-[11px] font-medium transition-colors ${
            !is3d
              ? 'bg-[#D4AF7A] text-[#0A0608]'
              : 'text-[#E8DFD3] hover:text-[#F5EFE8]'
          }`}
        >
          {t.viewer.modePhoto}
        </button>
      </div>

      {is3d ? (
        <Bouquet3DViewer
          bouquetId={bouquet.id}
          colorHarmony={bouquet.defaultColorHarmony}
          wrappingStyle={bouquet.defaultWrapping}
          ribbonStyle={bouquet.defaultRibbon}
          backgroundTheme={bouquet.defaultBackground}
          visualEffect="golden-shimmer"
          showPhotoToggle={false}
          minimalChrome
          caption={copy.name}
          className="h-full w-full border-0"
        />
      ) : (
        <Link to={`/bouquets/${bouquet.slug}`} className="group block h-full w-full">
          <img
            src={bouquet.imageUrl}
            alt={copy.name}
            loading="lazy"
            className="h-full w-full object-cover brightness-[0.95] transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>
      )}
    </div>
  );
}
