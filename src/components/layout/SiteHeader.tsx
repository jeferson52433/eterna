import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { HelpCircle, Menu, X } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import { Locale } from '../../types/eterna';

interface SiteHeaderProps {
  onOpenHelp: () => void;
}

export function SiteHeader({ onOpenHelp }: SiteHeaderProps) {
  const { t, locale, setLocale } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
      isActive
        ? 'text-[#D4AF7A] border-b border-[#D4AF7A]'
        : 'text-[#C4B3A8] hover:text-[#F5EFE8]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#F5EFE8]/10 bg-[#0A0608]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:gap-6 sm:px-8">
        {/* Brand wordmark */}
        <Link
          to="/"
          className="font-serif text-xl font-medium tracking-[0.22em] text-[#F5EFE8] whitespace-nowrap shrink-0 sm:text-2xl"
        >
          {t.brand.name}
        </Link>

        {/* Primary navigation */}
        <nav className="hidden items-center gap-6 lg:flex lg:gap-8" aria-label={t.nav.primaryLabel}>
          <NavLink to="/bouquets" className={navLinkClass}>
            {t.nav.bouquets}
          </NavLink>
          <NavLink to="/customize" className={navLinkClass}>
            {t.nav.customize}
          </NavLink>
          <NavLink to="/preview" className={navLinkClass}>
            {t.nav.experiences}
          </NavLink>
          <NavLink to="/dashboard" className={navLinkClass}>
            {t.nav.dashboard}
          </NavLink>
        </nav>

        {/* Right utility bar: top language switcher + help + primary CTA */}
        <div className="flex items-center gap-2 shrink-0 sm:gap-3">
          <div
            className="flex items-center border border-[#F5EFE8]/12 bg-[#140B0F]/80 p-0.5"
            role="group"
            aria-label={t.footer.language}
          >
            {(['es', 'en', 'de'] as Locale[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                aria-pressed={locale === code}
                className={`min-h-[34px] min-w-[34px] px-2 text-[11px] tracking-[0.08em] transition-colors sm:min-h-[36px] ${
                  locale === code
                    ? 'bg-[#D4AF7A] font-semibold text-[#0A0608]'
                    : 'text-[#C4B3A8] hover:text-[#F5EFE8]'
                }`}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenHelp}
            aria-label={t.help.button}
            title={t.help.button}
            className="hidden h-10 w-10 items-center justify-center border border-[#F5EFE8]/15 text-[#C4B3A8] transition-colors hover:border-[#D4AF7A]/60 hover:text-[#D4AF7A] md:inline-flex"
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/customize')}
            className="hidden min-h-[40px] items-center bg-[#D4AF7A] px-5 py-2 text-xs font-medium text-[#0A0608] transition-colors duration-200 hover:bg-[#E2C292] whitespace-nowrap shrink-0 md:inline-flex"
          >
            {t.nav.createGift}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={t.nav.toggleMenu}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center border border-[#F5EFE8]/15 text-[#F5EFE8] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {mobileOpen && (
        <div className="border-t border-[#F5EFE8]/10 bg-[#0F080C] px-5 py-5 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label={t.nav.primaryLabel}>
            <Link
              to="/bouquets"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center border-b border-[#F5EFE8]/8 text-base text-[#F5EFE8]"
            >
              {t.nav.bouquets}
            </Link>
            <Link
              to="/customize"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center border-b border-[#F5EFE8]/8 text-base text-[#F5EFE8]"
            >
              {t.nav.customize}
            </Link>
            <Link
              to="/preview"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center border-b border-[#F5EFE8]/8 text-base text-[#F5EFE8]"
            >
              {t.nav.experiences}
            </Link>
            <Link
              to="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center border-b border-[#F5EFE8]/8 text-base text-[#F5EFE8]"
            >
              {t.nav.dashboard}
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenHelp();
              }}
              className="flex min-h-[44px] items-center gap-2 border-b border-[#F5EFE8]/8 text-left text-base text-[#D4AF7A]"
            >
              <HelpCircle className="h-4 w-4" />
              {t.help.button}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate('/customize');
              }}
              className="mt-4 min-h-[46px] w-full bg-[#D4AF7A] px-5 py-3 text-sm font-medium text-[#0A0608]"
            >
              {t.nav.createGift}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
