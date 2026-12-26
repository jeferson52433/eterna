import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import { AnalyticsConsentState, getAnalyticsConsent, setAnalyticsConsent } from '../../lib/analytics';

export function ConsentBanner() {
  const { t } = useLocale();
  const [consent, setConsent] = useState<AnalyticsConsentState>(() =>
    typeof window !== 'undefined' ? getAnalyticsConsent() : 'accepted'
  );

  if (consent !== 'unset') return null;

  const choose = (choice: 'accepted' | 'declined') => {
    setAnalyticsConsent(choice);
    setConsent(choice);
  };

  return (
    <div
      role="region"
      aria-label={t.consent.ariaLabel}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#D4AF7A]/25 bg-[#0C070A]/95 px-4 py-3.5 backdrop-blur-md sm:px-6"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#C4B3A8]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF7A]" aria-hidden="true" />
          <p>
            {t.consent.body}{' '}
            <Link to="/privacy" className="text-[#F5EFE8] underline underline-offset-4 hover:text-[#D4AF7A]">
              {t.footer.privacy}
            </Link>
            .
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => choose('declined')}
            className="min-h-[38px] border border-[#F5EFE8]/20 px-4 py-1.5 text-xs text-[#C4B3A8] transition-colors hover:border-[#F5EFE8]/45 hover:text-[#F5EFE8] whitespace-nowrap"
          >
            {t.consent.decline}
          </button>
          <button
            type="button"
            onClick={() => choose('accepted')}
            className="min-h-[38px] bg-[#D4AF7A] px-4 py-1.5 text-xs font-medium text-[#0A0608] transition-colors hover:bg-[#E2C292] whitespace-nowrap"
          >
            {t.consent.accept}
          </button>
        </div>
      </div>
    </div>
  );
}
