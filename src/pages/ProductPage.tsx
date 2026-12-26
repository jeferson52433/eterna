import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BouquetPreviewStage } from '../components/bouquet/BouquetPreviewStage';
import { PRICING_CONFIG, TIER_ORDER, formatPrice } from '../config/pricing';
import { useGiftDraft } from '../context/GiftDraftContext';
import { useLocale } from '../context/LocaleContext';
import { getBouquetById, isValidBouquetId } from '../data/bouquets';
import { TierId } from '../types/eterna';

export function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, locale } = useLocale();
  const { selectBouquetTemplate } = useGiftDraft();
  const navigate = useNavigate();
  const [selectedTier, setSelectedTier] = useState<TierId>('premium');

  const isFound = isValidBouquetId(slug);
  const bouquet = getBouquetById(slug);
  const copy = t.bouquets[bouquet.id];
  const tierCopy = t.tiers[selectedTier];

  if (!isFound) {
    return (
      <div className="mx-auto max-w-xl px-5 py-28 text-center">
        <h1 className="font-serif text-4xl font-normal text-[#F5EFE8]">
          {t.product.notFoundTitle}
        </h1>
        <p className="mt-3 text-sm text-[#C4B3A8]">{t.product.notFoundBody}</p>
        <Link to="/bouquets" className="mt-6 inline-block border-b border-[#D4AF7A] pb-1 text-sm text-[#D4AF7A]">
          {t.product.backToCatalog}
        </Link>
      </div>
    );
  }

  const handleCustomize = () => {
    selectBouquetTemplate(bouquet.id, selectedTier);
    navigate(`/customize?bouquet=${bouquet.slug}&tier=${selectedTier}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-16">
      <Link
        to="/bouquets"
        className="mb-8 inline-flex items-center gap-2 text-xs text-[#C4B3A8] transition-colors hover:text-[#F5EFE8]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>{t.product.backToCatalog}</span>
      </Link>

      <div className="grid items-start gap-12 lg:grid-cols-12">
        {/* Left: Studio Visual Preview Stage */}
        <div className="lg:sticky lg:top-24 lg:col-span-6">
          <BouquetPreviewStage
            bouquetId={bouquet.id}
            colorHarmony={bouquet.defaultColorHarmony}
            wrappingStyle={bouquet.defaultWrapping}
            ribbonStyle={bouquet.defaultRibbon}
            backgroundTheme={bouquet.defaultBackground}
            visualEffect="falling-petals"
            alt={copy.name}
            wrappingLabel={t.wrappings[bouquet.defaultWrapping]}
            ribbonLabel={t.ribbons[bouquet.defaultRibbon]}
            caption={t.product.previewLabel}
            defaultMode="photo"
            showModeToggle
            viewer3dLabel={t.recipient.viewer3dLabel}
            viewerPhotoLabel={t.recipient.viewerPhotoLabel}
            viewerHint={t.recipient.viewerHint}
            className="aspect-[3/4] w-full"
          />
          <p className="mt-3 text-xs leading-relaxed text-[#C4B3A8]/75">
            {t.product.architectureNote}
          </p>
        </div>

        {/* Right: Contiguous Purchase & Edition Selection Module */}
        <div className="lg:col-span-6">
          <p className="text-xs text-[#D4AF7A]">{copy.flowers}</p>
          <h1 className="mt-3 font-serif text-4xl font-normal text-[#F5EFE8] sm:text-5xl">
            {copy.name}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#C4B3A8]">
            {copy.description}
          </p>

          <div className="mt-10 border-t border-[#F5EFE8]/10 pt-8">
            <p className="text-xs text-[#C4B3A8]">{t.product.selectTier}</p>
            <div className="mt-4 space-y-3">
              {TIER_ORDER.map((tierId) => {
                const cfg = PRICING_CONFIG[tierId];
                const info = t.tiers[tierId];
                const active = selectedTier === tierId;
                return (
                  <button
                    key={tierId}
                    type="button"
                    onClick={() => setSelectedTier(tierId)}
                    className={`flex w-full items-center justify-between border px-5 py-4 text-left transition-colors ${
                      active
                        ? 'border-[#D4AF7A] bg-[#1D0F15]'
                        : 'border-[#F5EFE8]/12 bg-[#0E070A] hover:border-[#F5EFE8]/30'
                    }`}
                  >
                    <div>
                      <p className="font-serif text-xl text-[#F5EFE8]">{info.name}</p>
                      <p className="mt-0.5 text-xs text-[#C4B3A8]">{info.summary}</p>
                    </div>
                    <span className="ml-4 font-serif text-2xl tabular-nums text-[#D4AF7A] whitespace-nowrap">
                      {formatPrice(cfg.amountCents, cfg.currency, locale)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 border-t border-[#F5EFE8]/10 pt-6">
            <p className="text-xs text-[#C4B3A8]">{t.product.includesLabel}</p>
            <ul className="mt-3 space-y-2 text-sm text-[#E8DFD3]">
              {tierCopy.features.map((feat, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#D4AF7A]" aria-hidden="true" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={handleCustomize}
            className="mt-9 inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 bg-[#D4AF7A] px-8 py-4 text-sm font-medium text-[#0A0608] transition-colors hover:bg-[#E2C292]"
          >
            <span>{t.product.customizeThis}</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="mt-4 text-xs leading-relaxed text-[#C4B3A8]/80">
            {t.product.digitalOnlyNote}
          </p>
        </div>
      </div>
    </div>
  );
}
