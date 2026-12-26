import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronDown, HelpCircle, Sparkles } from 'lucide-react';
import { BouquetCardStage } from '../components/bouquet/BouquetCardStage';
import { PRICING_CONFIG, TIER_ORDER, formatPrice } from '../config/pricing';
import { useLocale } from '../context/LocaleContext';
import { BOUQUETS } from '../data/bouquets';
import { BouquetId, OpeningStyleId } from '../types/eterna';

const OPENING_ORDER: OpeningStyleId[] = [
  'cinematic',
  'love-letter',
  'magical-garden',
  'personal-surprise',
];

interface HomePageProps {
  onOpenHelp: () => void;
}

export function HomePage({ onOpenHelp }: HomePageProps) {
  const { t, locale } = useLocale();
  const navigate = useNavigate();
  const [heroMode, setHeroMode] = useState<'3d' | 'photo'>('photo');
  const [active3dId, setActive3dId] = useState<BouquetId | null>(null);
  const heroBouquet = BOUQUETS[0];
  const exampleBouquet = BOUQUETS[2];
  const essentialPrice = formatPrice(PRICING_CONFIG.essential.amountCents, 'EUR', locale);

  return (
    <div className="bg-[#0A0608] text-[#F5EFE8]">
      {/* Section 1: Editorial Storefront Hero */}
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-14">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs tracking-wide text-[#D4AF7A]">{t.home.eyebrow}</p>
            <h1 className="mt-5 font-serif text-[clamp(2.6rem,5vw,4.5rem)] font-normal leading-[1.06] text-[#F5EFE8]">
              {t.home.heroTitle}
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-[#C4B3A8]">
              {t.home.heroSubtitle}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => navigate('/bouquets')}
                className="inline-flex min-h-[48px] items-center gap-2.5 bg-[#D4AF7A] px-8 py-3.5 text-sm font-medium text-[#0A0608] transition-colors duration-200 hover:bg-[#E2C292] whitespace-nowrap"
              >
                <span>{t.home.primaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <Link
                to="/preview?example=1"
                className="inline-flex min-h-[44px] items-center border-b border-[#F5EFE8]/35 text-sm text-[#F5EFE8] transition-colors hover:border-[#D4AF7A] hover:text-[#D4AF7A] whitespace-nowrap"
              >
                {t.home.exampleCta}
              </Link>
            </div>

            <p className="mt-10 text-xs text-[#C4B3A8]/75">{t.brand.digitalNote}</p>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[3/4] w-full overflow-hidden border border-[#F5EFE8]/10 bg-[#070A16] lg:h-full lg:min-h-[540px]">
              <BouquetCardStage
                bouquet={heroBouquet}
                is3d={heroMode === '3d'}
                onSelectMode={setHeroMode}
                className="h-full w-full border-0"
              />
              {heroMode === 'photo' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0608]/80 via-transparent to-transparent"
                />
              )}
              <div className="pointer-events-none absolute bottom-6 left-6 right-6 z-10 flex items-end justify-between gap-4">
                <div>
                  <p className="font-serif text-2xl text-[#F5EFE8]">
                    {t.bouquets[heroBouquet.id].name}
                  </p>
                  <p className="mt-1 text-xs text-[#E8DFD3]/85">
                    {t.bouquets[heroBouquet.id].shortNote}
                  </p>
                </div>
                <span className="text-xs tabular-nums text-[#D4AF7A]">
                  {t.catalog.fromPrice} {essentialPrice}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: How It Works (3 Clear Steps) */}
      <section
        id="how-it-works"
        className="scroll-mt-24 border-t border-[#F5EFE8]/10 bg-[#0D070A] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl font-normal text-[#F5EFE8] sm:text-4xl">
              {t.home.howItWorksTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#C4B3A8]">
              {t.home.howItWorksSubtitle}
            </p>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {t.home.howItWorksSteps.map((step, idx) => (
              <div
                key={step.title}
                className="border-t border-[#D4AF7A]/35 pt-6"
              >
                <span className="font-serif text-3xl tabular-nums text-[#D4AF7A]">
                  0{idx + 1}
                </span>
                <h3 className="mt-3 font-serif text-2xl font-normal text-[#F5EFE8]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#C4B3A8]">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Six Signature Bouquets */}
      <section
        id="collection"
        className="scroll-mt-24 border-t border-[#F5EFE8]/10 bg-[#0A0608] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <h2 className="font-serif text-3xl font-normal text-[#F5EFE8] sm:text-4xl">
                {t.home.collectionTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#C4B3A8]">
                {t.home.collectionSubtitle}
              </p>
            </div>
            <Link
              to="/bouquets"
              className="min-h-[40px] inline-flex items-center border-b border-[#D4AF7A]/50 text-xs text-[#D4AF7A] transition-colors hover:border-[#D4AF7A] whitespace-nowrap"
            >
              {t.home.viewAllBouquets}
            </Link>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {BOUQUETS.map((bouquet) => {
              const copy = t.bouquets[bouquet.id];
              return (
                <div
                  key={bouquet.id}
                  className="flex flex-col transition-transform duration-300 hover:-translate-y-0.5"
                >
                  <BouquetCardStage
                    bouquet={bouquet}
                    is3d={active3dId === bouquet.id}
                    onSelectMode={(mode) =>
                      setActive3dId(mode === '3d' ? bouquet.id : null)
                    }
                    className="aspect-[3/4] w-full"
                  />
                  <Link
                    to={`/bouquets/${bouquet.slug}`}
                    className="group mt-4 flex flex-col"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-serif text-2xl font-normal text-[#F5EFE8] transition-colors group-hover:text-[#D4AF7A]">
                        {copy.name}
                      </h3>
                      <span className="text-sm tabular-nums text-[#C4B3A8]">
                        {t.catalog.fromPrice} {essentialPrice}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#C4B3A8]/85">{copy.shortNote}</p>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Interactive Gift Example Highlight */}
      <section className="border-t border-[#F5EFE8]/10 bg-[#120A0E] py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="aspect-[4/5] w-full overflow-hidden border border-[#D4AF7A]/25 bg-[#0A0608]">
              <img
                src={exampleBouquet.imageUrl}
                alt={t.bouquets[exampleBouquet.id].name}
                loading="lazy"
                className="h-full w-full object-cover brightness-[0.94]"
              />
            </div>
          </div>
          <div className="lg:col-span-7 lg:pl-8">
            <div className="inline-flex items-center gap-2 text-xs text-[#D4AF7A]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t.home.exampleEyebrow}</span>
            </div>
            <h2 className="mt-4 font-serif text-3xl font-normal text-[#F5EFE8] sm:text-4xl">
              {t.home.exampleTitle}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#C4B3A8]">
              {t.home.exampleBody}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('/preview?example=1')}
                className="inline-flex min-h-[48px] items-center gap-2 bg-[#D4AF7A] px-7 py-3 text-sm font-medium text-[#0A0608] transition-colors hover:bg-[#E2C292]"
              >
                <span>{t.home.exampleCta}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                to="/customize"
                className="inline-flex min-h-[48px] items-center border border-[#F5EFE8]/25 px-7 py-3 text-xs font-medium text-[#F5EFE8] transition-colors hover:border-[#D4AF7A] hover:text-[#D4AF7A]"
              >
                {t.home.secondaryCta}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Four Opening Experiences + Privacy Craft */}
      <section className="border-t border-[#F5EFE8]/10 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="font-serif text-3xl font-normal text-[#F5EFE8] sm:text-4xl">
                {t.home.experiencesTitle}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#C4B3A8]">
                {t.home.experiencesSubtitle}
              </p>

              <div className="mt-10 border-t border-[#F5EFE8]/10 pt-8">
                <h3 className="font-serif text-2xl font-normal text-[#F5EFE8]">
                  {t.home.craftTitle}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#C4B3A8]">
                  {t.home.craftBody}
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-[#E8DFD3]">
                  {t.home.craftPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#D4AF7A]"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="divide-y divide-[#F5EFE8]/10 border-y border-[#F5EFE8]/10">
                {OPENING_ORDER.map((styleId, idx) => (
                  <div
                    key={styleId}
                    className="flex flex-col justify-between gap-4 py-7 sm:flex-row sm:items-center"
                  >
                    <div className="max-w-lg">
                      <p className="text-xs tabular-nums text-[#D4AF7A]">0{idx + 1}.</p>
                      <h3 className="mt-1 font-serif text-2xl font-normal text-[#F5EFE8]">
                        {t.openings[styleId].name}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#C4B3A8]">
                        {t.openings[styleId].description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/preview?opening=${styleId}&example=1`)}
                      className="inline-flex min-h-[44px] items-center gap-2 self-start border border-[#F5EFE8]/20 px-4 py-2 text-xs text-[#F5EFE8] transition-colors hover:border-[#D4AF7A] hover:text-[#D4AF7A] sm:self-center whitespace-nowrap"
                    >
                      <span>{t.customizer.previewButton}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Digital Editions & Pricing */}
      <section
        id="pricing"
        className="scroll-mt-24 border-t border-[#F5EFE8]/10 bg-[#140B0F] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-xl">
            <h2 className="font-serif text-3xl font-normal text-[#F5EFE8] sm:text-4xl">
              {t.home.pricingTitle}
            </h2>
            <p className="mt-3 text-sm text-[#C4B3A8]">{t.home.pricingSubtitle}</p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {TIER_ORDER.map((tierId) => {
              const cfg = PRICING_CONFIG[tierId];
              const copy = t.tiers[tierId];
              const featured = tierId === 'premium';
              return (
                <div
                  key={tierId}
                  className={`flex flex-col justify-between border p-8 ${
                    featured
                      ? 'border-[#D4AF7A]/60 bg-[#1D0F15]'
                      : 'border-[#F5EFE8]/12 bg-[#0F080C]'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-serif text-3xl font-normal text-[#F5EFE8]">
                        {copy.name}
                      </h3>
                      <span className="font-serif text-3xl tabular-nums text-[#D4AF7A]">
                        {formatPrice(cfg.amountCents, cfg.currency, locale)}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#C4B3A8]">
                      {copy.summary}
                    </p>
                    <ul className="mt-6 space-y-2.5 border-t border-[#F5EFE8]/10 pt-6 text-sm text-[#E8DFD3]">
                      {copy.features.map((feat, idx) => (
                        <li key={idx} className="leading-snug">
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/customize?tier=${tierId}`)}
                    className={`mt-8 min-h-[46px] w-full px-5 py-3 text-xs font-medium transition-colors ${
                      featured
                        ? 'bg-[#D4AF7A] text-[#0A0608] hover:bg-[#E2C292]'
                        : 'border border-[#F5EFE8]/25 text-[#F5EFE8] hover:border-[#D4AF7A] hover:text-[#D4AF7A]'
                    }`}
                  >
                    {t.catalog.customizeNow}
                  </button>
                </div>
              );
            })}
          </div>

          <p className="mt-6 text-xs text-[#C4B3A8]/80">{t.home.pricingNote}</p>
        </div>
      </section>

      {/* Section 7: Frequently Asked Questions */}
      <section
        id="faq"
        className="scroll-mt-24 border-t border-[#F5EFE8]/10 bg-[#0A0608] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <div className="text-center">
            <h2 className="font-serif text-3xl font-normal text-[#F5EFE8] sm:text-4xl">
              {t.home.faqTitle}
            </h2>
            <p className="mt-3 text-sm text-[#C4B3A8]">{t.home.faqSubtitle}</p>
          </div>

          <div className="mt-12 divide-y divide-[#F5EFE8]/12 border-y border-[#F5EFE8]/12">
            {t.home.faqs.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 font-serif text-xl text-[#F5EFE8] transition-colors hover:text-[#D4AF7A] sm:text-2xl">
                  <span>{item.q}</span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-[#D4AF7A] transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#C4B3A8]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={onOpenHelp}
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#D4AF7A]/40 px-6 text-xs uppercase tracking-[0.18em] text-[#D4AF7A] transition-colors hover:bg-[#D4AF7A]/10"
            >
              <HelpCircle className="h-4 w-4" />
              <span>{t.help.button}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
