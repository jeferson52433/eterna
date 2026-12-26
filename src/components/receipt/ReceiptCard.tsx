import React, { useState } from 'react';
import { Download, Loader2, Mail, Receipt, Send } from 'lucide-react';
import { formatPrice } from '../../config/pricing';
import { useAuth } from '../../context/AuthContext';
import { useLocale } from '../../context/LocaleContext';
import { downloadReceiptPdf } from '../../lib/receiptPdf';
import { getPublicGiftUrl } from '../../lib/shareUrl';

export interface ReceiptCardProps {
  orderId: string;
  createdAt?: Date | null;
  tier: 'essential' | 'premium' | 'ultimate';
  bouquetId: string;
  bouquetName: string;
  recipientName: string;
  amountCents: number;
  discountCode?: string | null;
  discountCents?: number | null;
  currency?: 'EUR';
  paymentMode: 'stripe' | 'demo' | 'stripe_test';
  status: 'demo_completed' | 'pending_payment' | 'paid' | 'failed';
  giftToken?: string | null;
}

export function ReceiptCard({
  orderId,
  createdAt,
  tier,
  bouquetId,
  bouquetName,
  recipientName,
  amountCents,
  discountCode,
  discountCents,
  currency = 'EUR',
  paymentMode,
  status,
  giftToken,
}: ReceiptCardProps) {
  const { t, locale } = useLocale();
  const { user } = useAuth();
  const [email, setEmail] = useState(user?.email || '');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent' | 'fallback' | 'error'>('idle');

  const dateFormatted = (createdAt || new Date()).toLocaleString(locale);
  const planName = t.tiers[tier]?.name || tier;
  const giftUrl = giftToken ? getPublicGiftUrl(giftToken) : '';
  const subtotalCents = amountCents + (discountCents || 0);

  const statusLabel =
    status === 'paid' || status === 'demo_completed'
      ? t.receipt.statusPaidTest
      : status === 'pending_payment'
        ? t.receipt.statusPending
        : t.receipt.statusFailed;

  const handleDownloadPdf = () => {
    downloadReceiptPdf({
      orderId,
      dateFormatted,
      planName,
      bouquetName,
      recipientName,
      subtotalCents,
      discountCode,
      discountCents,
      totalCents: amountCents,
      currency,
      statusLabel,
      paymentMode,
      giftUrl: giftUrl || null,
      locale,
    });
  };

  const handleSendReceiptEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    if (!user) {
      setEmailStatus('fallback');
      return;
    }
    setEmailStatus('sending');
    try {
      const idToken = await user.getIdToken();
      const resp = await fetch('/api/email/send-receipt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          to: email.trim(),
          orderId,
          tier,
          bouquetId,
          bouquetName,
          recipientName,
          amountCents,
          discountCode: discountCode || '',
          discountCents: discountCents || 0,
          paymentMode,
          status,
          giftToken: giftToken || '',
          createdAtIso: (createdAt || new Date()).toISOString(),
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

  const mailtoSubject = encodeURIComponent(`${t.receipt.title} — ${orderId}`);
  const mailtoBody = encodeURIComponent(
    [
      `${t.receipt.orderRef}: ${orderId}`,
      `${t.receipt.date}: ${dateFormatted}`,
      `${t.receipt.plan}: ${planName}`,
      `${t.receipt.bouquet}: ${bouquetName}`,
      `${t.receipt.recipient}: ${recipientName}`,
      `${t.receipt.total}: ${formatPrice(amountCents, currency, locale)}`,
      `${t.receipt.status}: ${statusLabel}`,
      giftUrl ? `${t.checkout.privateLinkLabel}: ${giftUrl}` : '',
    ]
      .filter(Boolean)
      .join('\n')
  );

  return (
    <div className="border border-[#D4AF7A]/35 bg-[#120A0E] p-6 text-left">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F5EFE8]/10 pb-4">
        <div className="flex items-center gap-2 text-[#D4AF7A]">
          <Receipt className="h-4 w-4" />
          <h2 className="font-serif text-2xl font-normal text-[#F5EFE8]">{t.receipt.title}</h2>
        </div>
        <button
          type="button"
          onClick={handleDownloadPdf}
          className="inline-flex min-h-[40px] items-center gap-2 bg-[#D4AF7A] px-4 py-2 text-xs font-medium text-[#0A0608] transition-colors hover:bg-[#E2C292] whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{t.receipt.downloadPdf}</span>
        </button>
      </div>

      <dl className="mt-5 space-y-2.5 text-xs">
        <div className="flex justify-between gap-4 border-b border-[#F5EFE8]/8 pb-2">
          <dt className="text-[#C4B3A8]">{t.receipt.orderRef}</dt>
          <dd className="font-mono tabular-nums text-[#F5EFE8]">{orderId}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-[#F5EFE8]/8 pb-2">
          <dt className="text-[#C4B3A8]">{t.receipt.date}</dt>
          <dd className="tabular-nums text-[#F5EFE8]">{dateFormatted}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-[#F5EFE8]/8 pb-2">
          <dt className="text-[#C4B3A8]">{t.receipt.plan}</dt>
          <dd className="text-[#F5EFE8]">{planName}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-[#F5EFE8]/8 pb-2">
          <dt className="text-[#C4B3A8]">{t.receipt.bouquet}</dt>
          <dd className="text-[#F5EFE8]">{bouquetName}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-[#F5EFE8]/8 pb-2">
          <dt className="text-[#C4B3A8]">{t.receipt.recipient}</dt>
          <dd className="text-[#F5EFE8]">{recipientName}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-[#F5EFE8]/8 pb-2">
          <dt className="text-[#C4B3A8]">{t.receipt.status}</dt>
          <dd className={status === 'failed' ? 'text-[#E3A5B5]' : 'text-[#D4AF7A]'}>{statusLabel}</dd>
        </div>
        {discountCode && (discountCents || 0) > 0 && (
          <>
            <div className="flex justify-between gap-4 pt-1">
              <dt className="text-[#C4B3A8]">{t.checkout.subtotalLabel}</dt>
              <dd className="tabular-nums text-[#F5EFE8]">
                {formatPrice(subtotalCents, currency, locale)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 text-[#D4AF7A]">
              <dt>
                {t.checkout.discountLabel} ({discountCode})
              </dt>
              <dd className="tabular-nums">
                −{formatPrice(discountCents || 0, currency, locale)}
              </dd>
            </div>
          </>
        )}
        <div className="flex items-baseline justify-between gap-4 border-t border-[#F5EFE8]/15 pt-3">
          <dt className="text-xs font-medium text-[#F5EFE8]">{t.receipt.total}</dt>
          <dd className="font-serif text-3xl tabular-nums text-[#D4AF7A]">
            {formatPrice(amountCents, currency, locale)}
          </dd>
        </div>
      </dl>

      {/* Send receipt by email */}
      <form onSubmit={handleSendReceiptEmail} className="mt-5 border-t border-[#F5EFE8]/10 pt-4">
        <label htmlFor={`receipt-email-${orderId}`} className="mb-2 flex items-center gap-1.5 text-xs text-[#C4B3A8]">
          <Mail className="h-3.5 w-3.5 text-[#D4AF7A]" />
          <span>{t.receipt.sendByEmail}</span>
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id={`receipt-email-${orderId}`}
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailStatus !== 'idle') setEmailStatus('idle');
            }}
            placeholder="tu@correo.com"
            className="min-h-[40px] flex-1 border border-[#F5EFE8]/20 bg-[#0A0608] px-3 py-2 text-xs text-[#F5EFE8] focus:border-[#D4AF7A] focus:outline-none"
          />
          <button
            type="submit"
            disabled={emailStatus === 'sending'}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 border border-[#D4AF7A]/60 px-4 py-2 text-xs text-[#D4AF7A] transition-colors hover:bg-[#D4AF7A] hover:text-[#0A0608] disabled:opacity-50 whitespace-nowrap"
          >
            {emailStatus === 'sending' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            <span>{t.receipt.sendButton}</span>
          </button>
        </div>
        {emailStatus === 'sent' && (
          <p className="mt-2 text-xs text-[#D4AF7A]">{t.receipt.emailSent}</p>
        )}
        {emailStatus === 'fallback' && (
          <p className="mt-2 text-xs text-[#C4B3A8]">
            {t.receipt.emailFallbackNote}{' '}
            <a
              href={`mailto:${encodeURIComponent(email.trim())}?subject=${mailtoSubject}&body=${mailtoBody}`}
              className="text-[#D4AF7A] underline underline-offset-4"
            >
              {t.checkoutResult.openMailApp}
            </a>
          </p>
        )}
        {emailStatus === 'error' && (
          <p className="mt-2 text-xs text-[#E3A5B5]">{t.receipt.emailError}</p>
        )}
      </form>
    </div>
  );
}
