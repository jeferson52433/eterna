import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BouquetCardStage } from '../components/bouquet/BouquetCardStage';
import { PRICING_CONFIG, formatPrice } from '../config/pricing';
import { useLocale } from '../context/LocaleContext';
import { BOUQUETS } from '../data/bouquets';
import { OCCASION_TEMPLATES } from '../data/occasions';
import { BouquetId } from '../types/eterna';

type MoodFilter = 'all' | 'romantic' | 'timeless' | 'radiant';

export function CatalogPage() {
  const { t, locale } = useLocale();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<MoodFilter>('all');
  const [active3dId, setActive3dId] = useState<BouquetId | null>(null);

  const essentialPrice = formatPrice(PRICING_CONFIG.essential.amountCents, 'EUR', locale);
  const filtered = filter === 'all' ? BOUQUETS : BOUQUETS.filter((b) => b.moodCategory === filter);

  const tabs: { id: MoodFilter; label: string }[] = [
    { id: 'all', label: t.catalog.filterAll },
    { id: 'romantic', label: t.catalog.filterRomantic },
    { id: 'timeless', label: t.catalog.filterTimeless },
    { id: 'radiant', label: t.catalog.filterRadiant },
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
      <div className="max-w-2xl">
        <h1 className="font-serif text-4xl font-normal text-[#F5EFE8] sm:text-5xl">
          {t.catalog.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#C4B3A8]">
          {t.catalog.subtitle}
        </p>
      </div>

      {/* Occasion Starter Templates */}
      <section className="mt-10 border-y border-[#F5EFE8]/10 py-6">
        <p className="text-xs tracking-[0.2em] uppercase text-[#D4AF7A]">
          {t.occasions.sectionTitle}
        </p>
        <p className="mt-1 text-xs text-[#C4B3A8]">{t.occasions.sectionSubtitle}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {OCCASION_TEMPLATES.map((occ) => (
            <button
              key={occ.id}
              type="button"
              onClick={() => navigate(`/customize?bouquet=${occ.bouquetId}&occasion=${occ.id}`)}
              className="group border border-[#F5EFE8]/12 bg-[#120A0E] p-4 text-left transition-colors hover:border-[#D4AF7A]/60"
            >
              <p className="font-serif text-lg text-[#F5EFE8] group-hover:text-[#D4AF7A]">
                {occ.label[locale]}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#C4B3A8]">
                {occ.subtitle[locale]}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Interactive Filter Segmented Bar */}
      <div className="mt-10 flex flex-wrap items-center gap-2 border-b border-[#F5EFE8]/10 pb-5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`min-h-[40px] px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              filter === tab.id
                ? 'bg-[#D4AF7A] text-[#0A0608]'
                : 'border border-[#F5EFE8]/15 text-[#C4B3A8] hover:border-[#D4AF7A]/60 hover:text-[#F5EFE8]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((bouquet) => {
          const copy = t.bouquets[bouquet.id];
          return (
            <article key={bouquet.id} className="flex flex-col">
              <BouquetCardStage
                bouquet={bouquet}
                is3d={active3dId === bouquet.id}
                onSelectMode={(mode) =>
                  setActive3dId(mode === '3d' ? bouquet.id : null)
                }
                className="aspect-[3/4] w-full"
              />
              <div className="mt-5 flex flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="font-serif text-2xl font-normal text-[#F5EFE8]">
                      <Link to={`/bouquets/${bouquet.slug}`} className="hover:text-[#D4AF7A] transition-colors">
                        {copy.name}
                      </Link>
                    </h2>
                    <span className="text-sm tabular-nums text-[#D4AF7A]">
                      {t.catalog.fromPrice} {essentialPrice}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#C4B3A8]/85">{copy.flowers}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#C4B3A8]">
                    {copy.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-4 border-t border-[#F5EFE8]/10 pt-4">
                  <button
                    type="button"
                    onClick={() => navigate(`/customize?bouquet=${bouquet.slug}`)}
                    className="min-h-[42px] flex-1 bg-[#D4AF7A] px-4 py-2.5 text-xs font-medium text-[#0A0608] transition-colors hover:bg-[#E2C292]"
                  >
                    {t.catalog.customizeNow}
                  </button>
                  <Link
                    to={`/bouquets/${bouquet.slug}`}
                    className="inline-flex min-h-[42px] items-center justify-center border border-[#F5EFE8]/20 px-4 py-2.5 text-xs text-[#F5EFE8] transition-colors hover:border-[#D4AF7A]"
                  >
                    {t.catalog.explore}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
