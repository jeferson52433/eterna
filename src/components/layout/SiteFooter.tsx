import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import { Locale } from '../../types/eterna';

const LOCALE_LABELS: Record<Locale, string> = {
  es: 'Español',
  en: 'English',
  de: 'Deutsch',
};

interface SiteFooterProps {
  onOpenHelp: () => void;
}

export function SiteFooter({ onOpenHelp }: SiteFooterProps) {
  const { t, locale, setLocale } = useLocale();

  return (
    <footer className="border-t border-[#F5EFE8]/10 bg-[#080406] text-[#C4B3A8]">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-sm">
            <Link to="/" className="font-serif text-2xl tracking-[0.22em] text-[#F5EFE8]">
              {t.brand.name}
            </Link>
            <p className="mt-3 font-serif text-lg italic text-[#E8DFD3]">
              {t.brand.tagline}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#C4B3A8]/80">
              {t.footer.digitalOnly}
            </p>
          </div>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
              <Link to="/bouquets" className="min-h-[36px] inline-flex items-center hover:text-[#F5EFE8] transition-colors">
                {t.nav.bouquets}
              </Link>
              <Link to="/privacy" className="min-h-[36px] inline-flex items-center hover:text-[#F5EFE8] transition-colors">
                {t.footer.privacy}
              </Link>
              <Link to="/terms" className="min-h-[36px] inline-flex items-center hover:text-[#F5EFE8] transition-colors">
                {t.footer.terms}
              </Link>
              <Link to="/refunds" className="min-h-[36px] inline-flex items-center hover:text-[#F5EFE8] transition-colors">
                {t.footer.refunds}
              </Link>
              <Link to="/legal" className="min-h-[36px] inline-flex items-center hover:text-[#F5EFE8] transition-colors">
                {t.footer.legalNotice}
              </Link>
              <button
                type="button"
                onClick={onOpenHelp}
                className="min-h-[36px] inline-flex items-center gap-1.5 text-[#D4AF7A] hover:text-[#E2C292] transition-colors"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                {t.footer.help}
              </button>
              <Link to="/auth" className="min-h-[36px] inline-flex items-center hover:text-[#F5EFE8] transition-colors">
                {t.nav.signIn}
              </Link>
            </div>

            <div
              className="flex items-center gap-2 border-l border-[#F5EFE8]/15 pl-0 sm:pl-6"
              role="group"
              aria-label={t.footer.language}
            >
              {(['es', 'en', 'de'] as Locale[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  className={`min-h-[36px] px-2.5 text-xs transition-colors whitespace-nowrap ${
                    locale === code
                      ? 'border-b border-[#D4AF7A] text-[#D4AF7A] font-medium'
                      : 'text-[#C4B3A8] hover:text-[#F5EFE8]'
                  }`}
                >
                  {LOCALE_LABELS[code]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-[#F5EFE8]/8 pt-6 text-xs text-[#C4B3A8]/70">
          {t.footer.rights}
        </div>
      </div>
    </footer>
  );
}
