import React, { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ConsentBanner } from './components/layout/ConsentBanner';
import { HelpContactModal } from './components/layout/HelpContactModal';
import { SiteFooter } from './components/layout/SiteFooter';
import { SiteHeader } from './components/layout/SiteHeader';
import { AuthProvider } from './context/AuthContext';
import { GiftDraftProvider } from './context/GiftDraftContext';
import { LocaleProvider, useLocale } from './context/LocaleContext';
import { trackEvent } from './lib/analytics';
import { AuthPage } from './pages/AuthPage';
import { BouquetStudioPage } from './pages/BouquetStudioPage';
import { CatalogPage } from './pages/CatalogPage';
import { CheckoutPage } from './pages/CheckoutPage';
import {
  CheckoutCancelledPage,
  CheckoutFailedPage,
  CheckoutSuccessPage,
} from './pages/CheckoutResultPages';
import { CustomizerPage } from './pages/CustomizerPage';
import { DashboardPage } from './pages/DashboardPage';
import { HomePage } from './pages/HomePage';
import { LegalNoticePage, PrivacyPage, RefundsPage, TermsPage } from './pages/LegalPages';
import { PreviewPage } from './pages/PreviewPage';
import { ProductPage } from './pages/ProductPage';
import { RecipientGiftPage } from './pages/RecipientGiftPage';

function ScrollToAnchor() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      window.setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    trackEvent('page_view');
  }, [pathname, hash]);

  return null;
}

function AppShell() {
  const location = useLocation();
  const { t } = useLocale();
  const [helpOpen, setHelpOpen] = useState(false);
  const isRecipientRoute = location.pathname.startsWith('/gift/');

  if (isRecipientRoute) {
    return (
      <main id="main-content" className="min-h-screen bg-[#0A0608]">
        <ScrollToAnchor />
        <Routes>
          <Route path="/gift/:token" element={<RecipientGiftPage />} />
        </Routes>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#0A0608] text-[#F5EFE8]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[#D4AF7A] focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:text-[#0A0608]"
      >
        {t.nav.skipToContent}
      </a>
      <ScrollToAnchor />
      <SiteHeader onOpenHelp={() => setHelpOpen(true)} />
      <main id="main-content" className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage onOpenHelp={() => setHelpOpen(true)} />} />
          <Route path="/bouquets" element={<CatalogPage />} />
          <Route path="/bouquets/:slug" element={<ProductPage />} />
          <Route path="/customize" element={<CustomizerPage />} />
          <Route path="/studio/:token" element={<BouquetStudioPage />} />
          <Route path="/preview" element={<PreviewPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/checkout/success" element={<CheckoutSuccessPage />} />
          <Route path="/checkout/cancelled" element={<CheckoutCancelledPage />} />
          <Route path="/checkout/failed" element={<CheckoutFailedPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/refunds" element={<RefundsPage />} />
          <Route path="/legal" element={<LegalNoticePage />} />
          <Route path="*" element={<HomePage onOpenHelp={() => setHelpOpen(true)} />} />
        </Routes>
      </main>
      <SiteFooter onOpenHelp={() => setHelpOpen(true)} />
      <HelpContactModal open={helpOpen} onClose={() => setHelpOpen(false)} />
      <ConsentBanner />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <LocaleProvider>
          <AuthProvider>
            <GiftDraftProvider>
              <BrowserRouter>
                <AppShell />
              </BrowserRouter>
            </GiftDraftProvider>
          </AuthProvider>
        </LocaleProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
