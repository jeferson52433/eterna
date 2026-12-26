import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  RefreshCw,
  Send,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { ReceiptCard } from '../components/receipt/ReceiptCard';
import { useAuth } from '../context/AuthContext';
import { useGiftDraft } from '../context/GiftDraftContext';
import { useLocale } from '../context/LocaleContext';
import { getPublicGiftUrl } from '../lib/shareUrl';
import { fetchOrderForOwner, markOrderAndGiftPaid, markOrderFailed } from '../services/giftService';
import { BouquetId, OrderRecord, TierId } from '../types/eterna';

interface SessionReceiptSnapshot {
  orderId: string;
  giftToken: string;
  tier: TierId;
  bouquetId: string;
  recipientName: string;
  amountCents: number;
  discountCode: string | null;
  discountCents: number;
  paymentMode: 'stripe' | 'demo' | 'stripe_test';
  status: 'demo_completed' | 'pending_payment' | 'paid' | 'failed';
  createdAt: Date | null;
}

export function CheckoutSuccessPage() {
  const { t, locale } = useLocale();
  const { user, authReady } = useAuth();
  const { resetDraft } = useGiftDraft();
  const [params] = useSearchParams();

  const sessionId = params.get('session_id') || '';
  const token = params.get('token') || '';
  const orderId = params.get('order') || '';

  const [verifying, setVerifying] = useState(Boolean(sessionId));
  const [verified, setVerified] = useState(false);
  const [waitingWebhook, setWaitingWebhook] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [receiptData, setReceiptData] = useState<SessionReceiptSnapshot | null>(null);
  const [orderRecord, setOrderRecord] = useState<OrderRecord | null>(null);

  const [recipientEmail, setRecipientEmail] = useState('');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent' | 'fallback' | 'error'>('idle');

  const resolvedToken = receiptData?.giftToken || token;
  const resolvedOrderId = receiptData?.orderId || orderId;
  const shareUrl = resolvedToken ? getPublicGiftUrl(resolvedToken) : '';

  const loadOrderSnapshot = useCallback(
    async (targetOrderId: string) => {
      if (!targetOrderId || !user) return;
      const ord = await fetchOrderForOwner(targetOrderId, user.uid);
      if (ord) setOrderRecord(ord);
    },
    [user]
  );

  const verifySession = useCallback(async () => {
    if (!sessionId || !user) return;
    setVerifying(true);
    setVerifyError(null);
    setWaitingWebhook(false);

    try {
      const idToken = await user.getIdToken();
      const resp = await fetch(`/api/payments/session/${encodeURIComponent(sessionId)}`, {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!resp.ok) {
        throw new Error(`VERIFY_${resp.status}`);
      }
      const data = (await resp.json()) as {
        paid: boolean;
        webhookConfirmed?: boolean;
        stripePaymentStatus?: string;
        status: 'paid' | 'pending' | 'failed';
        giftToken?: string;
        orderId?: string;
        tier?: TierId;
        bouquetId?: string;
        recipientName?: string;
        discountCode?: string | null;
        discountCents?: number;
        amountTotal?: number;
        paidAt?: string | null;
      };

      const finalToken = data.giftToken || token;
      const finalOrder = data.orderId || orderId;

      if (finalOrder) {
        setReceiptData({
          orderId: finalOrder,
          giftToken: finalToken,
          tier: data.tier || 'essential',
          bouquetId: data.bouquetId || '',
          recipientName: data.recipientName || '',
          amountCents: data.amountTotal ?? 0,
          discountCode: data.discountCode || null,
          discountCents: data.discountCents || 0,
          paymentMode: 'stripe',
          status: data.paid && data.webhookConfirmed ? 'paid' : data.status === 'failed' ? 'failed' : 'pending_payment',
          createdAt: data.paidAt ? new Date(data.paidAt) : new Date(),
        });
        loadOrderSnapshot(finalOrder);
      }

      if (data.paid && data.webhookConfirmed) {
        if (finalToken) {
          await markOrderAndGiftPaid(finalToken, finalOrder, sessionId);
        }
        resetDraft();
        setVerified(true);
        setWaitingWebhook(false);
      } else if (data.stripePaymentStatus === 'paid' && !data.webhookConfirmed) {
        // Strictly wait for verified Stripe webhook before activating gift link
        setWaitingWebhook(true);
        setVerified(false);
      } else if (data.status === 'failed') {
        if (finalOrder) await markOrderFailed(finalOrder, sessionId);
        setVerifyError(t.checkoutResult.failedBody);
      } else {
        setVerifyError(t.checkoutResult.pendingVerification);
      }
    } catch {
      setVerifyError(t.checkoutResult.verifyError);
    } finally {
      setVerifying(false);
    }
  }, [sessionId, user, token, orderId, resetDraft, t, loadOrderSnapshot]);

  useEffect(() => {
    if (!sessionId || !authReady) return;
    if (!user) {
      setVerifying(false);
      setVerifyError(t.checkoutResult.signInToVerify);
      return;
    }
    verifySession();
  }, [sessionId, authReady, user, t, verifySession]);

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked; input stays selectable
    }
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !resolvedToken || !recipientEmail.trim()) return;
    setEmailStatus('sending');
    try {
      const idToken = await user.getIdToken();
      const resp = await fetch('/api/email/send-gift-link', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          to: recipientEmail.trim(),
          giftToken: resolvedToken,
          senderName: user.displayName || 'ETERNA',
          locale,
        }),
      });
      if (resp.status === 501) {
        setEmailStatus('fallback');
        return;
      }
      if (!resp.ok) {
        setEmailStatus('error');
        return;
      }
      setEmailStatus('sent');
    } catch {
      setEmailStatus('error');
    }
  };

  if (verifying) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#D4AF7A]" />
        <h1 className="mt-6 font-serif text-3xl font-normal text-[#F5EFE8]">
          {t.checkoutResult.verifyingTitle}
        </h1>
        <p className="mt-2 text-sm text-[#C4B3A8]">{t.checkoutResult.verifyingBody}</p>
      </div>
    );
  }

  if (waitingWebhook) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF7A]/60 text-[#D4AF7A]">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
        <h1 className="font-serif text-3xl font-normal text-[#F5EFE8]">
          {t.checkoutResult.waitingWebhookTitle}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#C4B3A8]">
          {t.checkoutResult.waitingWebhookBody}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={verifySession}
            className="inline-flex min-h-[44px] items-center gap-2 bg-[#D4AF7A] px-6 py-2.5 text-xs font-medium text-[#0A0608] hover:bg-[#E2C292]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t.checkoutResult.checkStatusButton}</span>
          </button>
          <Link
            to="/dashboard"
            className="inline-flex min-h-[44px] items-center border border-[#F5EFE8]/25 px-6 py-2.5 text-xs text-[#F5EFE8]"
          >
            {t.checkout.goToDashboard}
          </Link>
        </div>
      </div>
    );
  }

  if (!verified && verifyError) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF7A]/50 text-[#D4AF7A]">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h1 className="font-serif text-3xl font-normal text-[#F5EFE8]">
          {t.checkoutResult.pendingTitle}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#C4B3A8]">{verifyError}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/dashboard"
            className="inline-flex min-h-[44px] items-center bg-[#D4AF7A] px-6 py-2.5 text-xs font-medium text-[#0A0608]"
          >
            {t.checkout.goToDashboard}
          </Link>
          <Link
            to="/checkout"
            className="inline-flex min-h-[44px] items-center border border-[#F5EFE8]/25 px-6 py-2.5 text-xs text-[#F5EFE8]"
          >
            {t.checkoutResult.retryCheckout}
          </Link>
        </div>
      </div>
    );
  }

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(`ETERNA — ${t.brand.tagline}`);
  const mailtoSubject = encodeURIComponent(t.checkoutResult.emailSubject);
  const mailtoBody = encodeURIComponent(`${t.checkoutResult.emailBodyText}\n\n${shareUrl}`);

  const receiptBouquetId = (orderRecord?.bouquetId || receiptData?.bouquetId || 'eternal-bloom') as BouquetId;
  const receiptBouquetName = t.bouquets[receiptBouquetId]?.name || receiptBouquetId;
  const receiptTier = (orderRecord?.tier || receiptData?.tier || 'essential') as TierId;
  const receiptAmount = orderRecord?.amountCents ?? receiptData?.amountCents ?? 0;
  const receiptMode = orderRecord?.paymentMode || receiptData?.paymentMode || 'stripe';
  const receiptStatus =
    orderRecord?.status || receiptData?.status || 'pending_payment';
  const receiptDate = orderRecord?.createdAt?.toDate ? orderRecord.createdAt.toDate() : receiptData?.createdAt || new Date();

  return (
    <div className="mx-auto max-w-2xl px-5 py-14 text-center sm:px-8 sm:py-20">
      {/* Visible 3-step Checkout Indicator */}
      <nav aria-label="Checkout steps" className="mb-8 flex items-center justify-center gap-3 overflow-x-auto border-b border-[#F5EFE8]/10 pb-4 text-xs">
        <span className="flex shrink-0 items-center gap-2 text-[#C4B3A8]">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#D4AF7A]/50 font-mono text-[10px] text-[#D4AF7A]">
            1
          </span>
          <span>{t.checkout.stepReview}</span>
        </span>
        <span aria-hidden="true" className="text-[#F5EFE8]/20">
          —
        </span>
        <span className="flex shrink-0 items-center gap-2 text-[#C4B3A8]">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#D4AF7A]/50 font-mono text-[10px] text-[#D4AF7A]">
            2
          </span>
          <span>{t.checkout.stepPay}</span>
        </span>
        <span aria-hidden="true" className="text-[#F5EFE8]/20">
          —
        </span>
        <span className="flex shrink-0 items-center gap-2 font-medium text-[#D4AF7A]">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#D4AF7A] font-mono text-[10px] text-[#0A0608]">
            3
          </span>
          <span>{t.checkout.stepReceipt}</span>
        </span>
      </nav>

      <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF7A] text-[#D4AF7A]">
        <Check className="h-5 w-5" />
      </div>
      <h1 className="font-serif text-4xl font-normal text-[#F5EFE8]">
        {t.checkout.successTitle}
      </h1>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#C4B3A8]">
        {t.checkout.successBody}
      </p>

      {resolvedToken && (
        <div className="mt-8 border border-[#D4AF7A]/30 bg-[#140B0F] p-6 text-left">
          {resolvedOrderId && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#C4B3A8]">
              <span>{t.checkout.orderRef}</span>
              <span className="font-mono tabular-nums text-[#F5EFE8]">{resolvedOrderId}</span>
            </div>
          )}

          <p className="mt-5 text-xs text-[#C4B3A8]">{t.checkout.privateLinkLabel}</p>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label={t.checkout.privateLinkLabel}
              className="min-h-[44px] flex-1 border border-[#F5EFE8]/20 bg-[#0A0608] px-3 py-2 font-mono text-xs text-[#F5EFE8]"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 bg-[#D4AF7A] px-5 py-2 text-xs font-medium text-[#0A0608] whitespace-nowrap"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? t.checkout.copied : t.checkout.copyLink}</span>
            </button>
          </div>

          {/* Share by Email */}
          <form onSubmit={handleSendEmail} className="mt-5 border-t border-[#F5EFE8]/10 pt-5">
            <label htmlFor="result-email" className="mb-2 flex items-center gap-1.5 text-xs text-[#C4B3A8]">
              <Mail className="h-3.5 w-3.5 text-[#D4AF7A]" />
              <span>{t.checkoutResult.sendEmailLabel}</span>
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                id="result-email"
                type="email"
                required
                value={recipientEmail}
                onChange={(e) => {
                  setRecipientEmail(e.target.value);
                  if (emailStatus !== 'idle') setEmailStatus('idle');
                }}
                placeholder="nombre@ejemplo.com"
                className="min-h-[42px] flex-1 border border-[#F5EFE8]/20 bg-[#0A0608] px-3 py-2 text-xs text-[#F5EFE8] focus:border-[#D4AF7A] focus:outline-none"
              />
              <button
                type="submit"
                disabled={emailStatus === 'sending' || !user}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 border border-[#D4AF7A]/60 px-4 py-2 text-xs text-[#D4AF7A] transition-colors hover:bg-[#D4AF7A] hover:text-[#0A0608] disabled:opacity-50 whitespace-nowrap"
              >
                {emailStatus === 'sending' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>{t.checkoutResult.sendEmailButton}</span>
              </button>
            </div>
            {emailStatus === 'sent' && (
              <p className="mt-2 text-xs text-[#D4AF7A]">{t.checkoutResult.emailSent}</p>
            )}
            {emailStatus === 'fallback' && (
              <p className="mt-2 text-xs text-[#C4B3A8]">
                {t.checkoutResult.emailFallbackNote}{' '}
                <a
                  href={`mailto:${encodeURIComponent(recipientEmail.trim())}?subject=${mailtoSubject}&body=${mailtoBody}`}
                  className="text-[#D4AF7A] underline underline-offset-4"
                >
                  {t.checkoutResult.openMailApp}
                </a>
              </p>
            )}
            {emailStatus === 'error' && (
              <p className="mt-2 text-xs text-[#E3A5B5]">{t.checkoutResult.emailError}</p>
            )}
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-[#F5EFE8]/10 pt-4 text-xs text-[#C4B3A8]">
            <span>{t.checkout.shareVia}:</span>
            <a
              href={`https://wa.me/?text=${encodedText}%20${encodedUrl}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[36px] items-center text-[#F5EFE8] underline underline-offset-4 hover:text-[#D4AF7A]"
            >
              WhatsApp
            </a>
            <a
              href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[36px] items-center text-[#F5EFE8] underline underline-offset-4 hover:text-[#D4AF7A]"
            >
              Telegram
            </a>
          </div>
        </div>
      )}

      {/* Purchase Receipt Card (with PDF Download, Test Disclaimer & Email) */}
      {resolvedOrderId && (
        <div className="mt-6">
          <ReceiptCard
            orderId={resolvedOrderId}
            createdAt={receiptDate}
            tier={receiptTier}
            bouquetId={receiptBouquetId}
            bouquetName={receiptBouquetName}
            recipientName={orderRecord?.recipientName || receiptData?.recipientName || '—'}
            amountCents={receiptAmount}
            discountCode={orderRecord?.discountCode ?? receiptData?.discountCode ?? null}
            discountCents={orderRecord?.discountCents ?? receiptData?.discountCents ?? 0}
            currency="EUR"
            paymentMode={receiptMode}
            status={receiptStatus}
            giftToken={resolvedToken || null}
          />
        </div>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {resolvedToken && (
          <Link
            to={`/studio/${resolvedToken}?new=1`}
            className="inline-flex min-h-[46px] items-center gap-2 bg-[#D4AF7A] px-6 py-2.5 text-xs font-medium text-[#0A0608] hover:bg-[#E2C292]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t.dashboard.designBouquet}</span>
          </Link>
        )}
        {resolvedToken && (
          <Link
            to={`/gift/${resolvedToken}`}
            className="inline-flex min-h-[46px] items-center gap-2 border border-[#F5EFE8]/25 px-6 py-2.5 text-xs text-[#F5EFE8] hover:border-[#D4AF7A]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>{t.checkout.openGiftPage}</span>
          </Link>
        )}
        <Link
          to="/dashboard"
          className="inline-flex min-h-[46px] items-center border border-[#F5EFE8]/20 px-6 py-2.5 text-xs text-[#C4B3A8] hover:border-[#D4AF7A] hover:text-[#F5EFE8]"
        >
          {t.checkout.goToDashboard}
        </Link>
      </div>
    </div>
  );
}

export function CheckoutCancelledPage() {
  const { t } = useLocale();
  const [params] = useSearchParams();
  const orderId = params.get('order') || '';

  useEffect(() => {
    if (orderId) {
      markOrderFailed(orderId).catch(() => {});
    }
  }, [orderId]);

  return (
    <div className="mx-auto max-w-xl px-5 py-20 text-center sm:px-8 sm:py-28">
      <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-[#D4AF7A]/50 text-[#D4AF7A]">
        <XCircle className="h-5 w-5" />
      </div>
      <h1 className="font-serif text-4xl font-normal text-[#F5EFE8]">
        {t.checkoutResult.cancelledTitle}
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#C4B3A8]">
        {t.checkoutResult.cancelledBody}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          to="/checkout"
          className="inline-flex min-h-[46px] items-center bg-[#D4AF7A] px-7 py-2.5 text-xs font-medium text-[#0A0608] hover:bg-[#E2C292]"
        >
          {t.checkoutResult.returnToCheckout}
        </Link>
        <Link
          to="/customize"
          className="inline-flex min-h-[46px] items-center border border-[#F5EFE8]/25 px-6 py-2.5 text-xs text-[#F5EFE8] hover:border-[#D4AF7A]"
        >
          {t.checkoutResult.backToAtelier}
        </Link>
      </div>
    </div>
  );
}

export function CheckoutFailedPage() {
  const { t } = useLocale();
  const [params] = useSearchParams();
  const orderId = params.get('order') || '';

  useEffect(() => {
    if (orderId) {
      markOrderFailed(orderId).catch(() => {});
    }
  }, [orderId]);

  return (
    <div className="mx-auto max-w-xl px-5 py-20 text-center sm:px-8 sm:py-28">
      <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-[#9E2A3B] text-[#E3A5B5]">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h1 className="font-serif text-4xl font-normal text-[#F5EFE8]">
        {t.checkoutResult.failedTitle}
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#C4B3A8]">
        {t.checkoutResult.failedBody}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          to="/checkout"
          className="inline-flex min-h-[46px] items-center bg-[#D4AF7A] px-7 py-2.5 text-xs font-medium text-[#0A0608] hover:bg-[#E2C292]"
        >
          {t.checkoutResult.retryCheckout}
        </Link>
        <Link
          to="/dashboard"
          className="inline-flex min-h-[46px] items-center border border-[#F5EFE8]/25 px-6 py-2.5 text-xs text-[#F5EFE8] hover:border-[#D4AF7A]"
        >
          {t.checkout.goToDashboard}
        </Link>
      </div>
    </div>
  );
}
