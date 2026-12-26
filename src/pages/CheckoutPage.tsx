import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, Lock, Tag, X } from 'lucide-react';
import { PRICING_CONFIG, formatPrice } from '../config/pricing';
import { useAuth } from '../context/AuthContext';
import { useGiftDraft } from '../context/GiftDraftContext';
import { useLocale } from '../context/LocaleContext';
import { getBouquetById } from '../data/bouquets';
import { createPendingOrderAndGift } from '../services/giftService';

interface ServerPricingQuote {
  baseAmountCents: number;
  discountCode: string | null;
  discountPercent: number;
  discountCents: number;
  finalAmountCents: number;
}

interface PaymentStatusInfo {
  stripeConfigured: boolean;
  stripeMode: 'live' | 'test' | 'unconfigured' | 'invalid_format';
  webhookConfigured: boolean;
}

export function CheckoutPage() {
  const { t, locale } = useLocale();
  const { user, authReady } = useAuth();
  const { draft, updateDraft } = useGiftDraft();
  const navigate = useNavigate();

  const tierCfg = PRICING_CONFIG[draft.tier];
  const bouquet = getBouquetById(draft.bouquetId);

  const [paymentStatus, setPaymentStatus] = useState<PaymentStatusInfo | null>(null);
  const [discountInput, setDiscountInput] = useState('');
  const [discountLoading, setDiscountLoading] = useState(false);
  const [discountError, setDiscountError] = useState<string | null>(null);
  const [appliedQuote, setAppliedQuote] = useState<ServerPricingQuote>({
    baseAmountCents: tierCfg.amountCents,
    discountCode: null,
    discountPercent: 0,
    discountCents: 0,
    finalAmountCents: tierCfg.amountCents,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/payments/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) {
          setPaymentStatus({
            stripeConfigured: Boolean(data.stripeConfigured),
            stripeMode: data.stripeMode || 'unconfigured',
            webhookConfigured: Boolean(data.webhookConfigured),
          });
        }
      })
      .catch(() => {
        if (active) {
          setPaymentStatus({
            stripeConfigured: false,
            stripeMode: 'unconfigured',
            webhookConfigured: false,
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    // Re-sync quote when tier changes
    if (appliedQuote.discountCode) {
      validateCode(appliedQuote.discountCode);
    } else {
      setAppliedQuote({
        baseAmountCents: tierCfg.amountCents,
        discountCode: null,
        discountPercent: 0,
        discountCents: 0,
        finalAmountCents: tierCfg.amountCents,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft.tier, tierCfg.amountCents]);

  const validateCode = async (rawCode: string) => {
    const clean = rawCode.trim();
    if (!clean) {
      setAppliedQuote({
        baseAmountCents: tierCfg.amountCents,
        discountCode: null,
        discountPercent: 0,
        discountCents: 0,
        finalAmountCents: tierCfg.amountCents,
      });
      setDiscountError(null);
      return;
    }
    setDiscountLoading(true);
    setDiscountError(null);
    try {
      const resp = await fetch('/api/payments/validate-discount', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier: draft.tier, code: clean }),
      });
      if (!resp.ok) throw new Error('BAD_RESP');
      const data = (await resp.json()) as {
        valid: boolean;
        baseAmountCents: number;
        discountCode: string | null;
        discountPercent: number;
        discountCents: number;
        finalAmountCents: number;
      };
      if (!data.valid || !data.discountCode) {
        setDiscountError(t.checkout.discountInvalid);
        setAppliedQuote({
          baseAmountCents: data.baseAmountCents,
          discountCode: null,
          discountPercent: 0,
          discountCents: 0,
          finalAmountCents: data.baseAmountCents,
        });
      } else {
        setAppliedQuote({
          baseAmountCents: data.baseAmountCents,
          discountCode: data.discountCode,
          discountPercent: data.discountPercent,
          discountCents: data.discountCents,
          finalAmountCents: data.finalAmountCents,
        });
      }
    } catch {
      setDiscountError(t.checkout.discountInvalid);
    } finally {
      setDiscountLoading(false);
    }
  };

  const handleApplyDiscount = () => {
    validateCode(discountInput);
  };

  const handleRemoveDiscount = () => {
    setDiscountInput('');
    setDiscountError(null);
    setAppliedQuote({
      baseAmountCents: tierCfg.amountCents,
      discountCode: null,
      discountPercent: 0,
      discountCents: 0,
      finalAmountCents: tierCfg.amountCents,
    });
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      navigate('/auth?next=/checkout');
      return;
    }

    if (!user.emailVerified) {
      setError(t.auth.verifyEmailNotice);
      return;
    }

    if (!draft.recipientName.trim() || !draft.senderName.trim()) {
      setError(t.checkout.validationError);
      return;
    }

    setSubmitting(true);
    try {
      if (!paymentStatus?.stripeConfigured) {
        setError(t.checkout.stripeNoteBody);
        return;
      }

      const pending = await createPendingOrderAndGift({
        ownerId: user.uid,
        customization: draft,
        locale,
        discountCode: appliedQuote.discountCode,
        discountCents: appliedQuote.discountCents,
        finalAmountCents: appliedQuote.finalAmountCents,
      });

      const idToken = await user.getIdToken();
      const resp = await fetch('/api/payments/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          tier: draft.tier,
          bouquetId: draft.bouquetId,
          recipientName: draft.recipientName.trim(),
          giftToken: pending.token,
          orderId: pending.orderId,
          discountCode: appliedQuote.discountCode || '',
          locale,
        }),
      });

      if (resp.ok) {
        const data = (await resp.json()) as { url?: string };
        if (data.url) {
          window.location.href = data.url;
          return;
        }
      }
      navigate(`/checkout/failed?order=${encodeURIComponent(pending.orderId)}`);
    } catch {
      setError(t.checkout.genericError);
    } finally {
      setSubmitting(false);
    }
  };

  const isStripeReady = Boolean(paymentStatus?.stripeConfigured);

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
      {/* Visible 3-step Checkout Flow: Review -> Pay -> Receipt & Link */}
      <nav aria-label="Checkout steps" className="mb-8 flex items-center gap-3 overflow-x-auto border-b border-[#F5EFE8]/10 pb-4 text-xs">
        <span className="flex shrink-0 items-center gap-2 text-[#C4B3A8]">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#D4AF7A]/50 font-mono text-[10px] text-[#D4AF7A]">
            1
          </span>
          <span>{t.checkout.stepReview}</span>
        </span>
        <span aria-hidden="true" className="text-[#F5EFE8]/20">
          —
        </span>
        <span className="flex shrink-0 items-center gap-2 font-medium text-[#D4AF7A]">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#D4AF7A] font-mono text-[10px] text-[#0A0608]">
            2
          </span>
          <span>{t.checkout.stepPay}</span>
        </span>
        <span aria-hidden="true" className="text-[#F5EFE8]/20">
          —
        </span>
        <span className="flex shrink-0 items-center gap-2 text-[#C4B3A8]/65">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#F5EFE8]/20 font-mono text-[10px]">
            3
          </span>
          <span>{t.checkout.stepReceipt}</span>
        </span>
      </nav>

      <h1 className="font-serif text-4xl font-normal text-[#F5EFE8]">{t.checkout.title}</h1>
      <p className="mt-2 text-sm text-[#C4B3A8]">{t.checkout.subtitle}</p>

      {paymentStatus && !isStripeReady && (
        <div role="alert" className="mt-6 border border-[#9E2A3B] bg-[#2B0D18] px-4 py-3 text-xs leading-relaxed text-[#F5EFE8]">
          <span className="font-medium text-[#E3A5B5]">{t.checkout.stripeNoteTitle}: </span>
          <span>{t.checkout.stripeNoteBody}</span>
        </div>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <form onSubmit={handleConfirm} className="space-y-6 lg:col-span-7" noValidate>
          {!authReady ? (
            <div className="flex items-center gap-2 py-8 text-sm text-[#C4B3A8]">
              <Loader2 className="h-4 w-4 animate-spin text-[#D4AF7A]" />
              <span>{t.dashboard.loading}</span>
            </div>
          ) : !user ? (
            <div className="border border-[#F5EFE8]/15 bg-[#140B0F] p-6">
              <div className="flex items-center gap-2 text-[#D4AF7A]">
                <Lock className="h-4 w-4" />
                <h2 className="font-serif text-2xl text-[#F5EFE8]">
                  {t.checkout.signInRequiredTitle}
                </h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#C4B3A8]">
                {t.checkout.signInRequiredBody}
              </p>
              <button
                type="button"
                onClick={() => navigate('/auth?next=/checkout')}
                className="mt-5 min-h-[46px] bg-[#D4AF7A] px-6 py-2.5 text-xs font-medium text-[#0A0608]"
              >
                {t.checkout.signInButton}
              </button>
            </div>
          ) : (
            <div className="space-y-5 border border-[#F5EFE8]/12 bg-[#140B0F] p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="co-recipient" className="mb-1.5 block text-xs text-[#C4B3A8]">
                    {t.customizer.fields.recipientName}
                  </label>
                  <input
                    id="co-recipient"
                    type="text"
                    required
                    maxLength={100}
                    value={draft.recipientName}
                    onChange={(e) => updateDraft({ recipientName: e.target.value })}
                    className="min-h-[44px] w-full border border-[#F5EFE8]/20 bg-[#0A0608] px-4 py-2 text-sm text-[#F5EFE8] focus:border-[#D4AF7A] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="co-sender" className="mb-1.5 block text-xs text-[#C4B3A8]">
                    {t.customizer.fields.senderName}
                  </label>
                  <input
                    id="co-sender"
                    type="text"
                    required
                    maxLength={100}
                    value={draft.senderName}
                    onChange={(e) => updateDraft({ senderName: e.target.value })}
                    className="min-h-[44px] w-full border border-[#F5EFE8]/20 bg-[#0A0608] px-4 py-2 text-sm text-[#F5EFE8] focus:border-[#D4AF7A] focus:outline-none"
                  />
                </div>
              </div>

              {/* Discount Code Input */}
              <div className="border-t border-[#F5EFE8]/10 pt-4">
                <label htmlFor="co-discount" className="mb-2 flex items-center gap-1.5 text-xs text-[#C4B3A8]">
                  <Tag className="h-3.5 w-3.5 text-[#D4AF7A]" />
                  <span>{t.checkout.discountLabel}</span>
                </label>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id="co-discount"
                    type="text"
                    maxLength={32}
                    value={discountInput}
                    onChange={(e) => setDiscountInput(e.target.value.toUpperCase())}
                    placeholder={t.checkout.discountPlaceholder}
                    className="min-h-[42px] flex-1 border border-[#F5EFE8]/20 bg-[#0A0608] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#F5EFE8] focus:border-[#D4AF7A] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={discountLoading || !discountInput.trim()}
                    onClick={handleApplyDiscount}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 border border-[#D4AF7A]/60 px-5 py-2 text-xs text-[#D4AF7A] transition-colors hover:bg-[#D4AF7A] hover:text-[#0A0608] disabled:opacity-45 whitespace-nowrap"
                  >
                    {discountLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>{t.checkout.discountApply}</span>
                  </button>
                </div>
                {appliedQuote.discountCode && (
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[#D4AF7A]">
                    <span>
                      {t.checkout.discountApplied}: <strong>{appliedQuote.discountCode}</strong> (−{appliedQuote.discountPercent}%)
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveDiscount}
                      className="inline-flex items-center gap-1 text-[#C4B3A8] hover:text-[#F5EFE8]"
                    >
                      <X className="h-3 w-3" />
                      <span>{t.customizer.remove}</span>
                    </button>
                  </div>
                )}
                {discountError && (
                  <p className="mt-2 text-xs text-[#E3A5B5]">{discountError}</p>
                )}
              </div>

              <div className="border-t border-[#F5EFE8]/10 pt-4 text-xs text-[#C4B3A8]">
                <p className="font-medium text-[#F5EFE8]">{t.checkout.stripeNoteTitle}</p>
                <p className="mt-1 leading-relaxed">{t.checkout.stripeNoteBody}</p>
              </div>

              {error && (
                <p
                  role="alert"
                  className="border border-[#9E2A3B] bg-[#2B0D18] p-3 text-xs leading-relaxed text-[#F5EFE8]"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || !isStripeReady}
                className="flex min-h-[50px] w-full items-center justify-center gap-2 bg-[#D4AF7A] px-6 py-3.5 text-sm font-medium text-[#0A0608] transition-colors hover:bg-[#E2C292] disabled:opacity-50"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {submitting
                    ? t.checkout.processing
                    : `${t.checkout.payStripeTestButton} · ${formatPrice(appliedQuote.finalAmountCents, 'EUR', locale)}`}
                </span>
              </button>
            </div>
          )}
        </form>

        {/* Order Summary Column */}
        <aside className="lg:col-span-5">
          <div className="border border-[#F5EFE8]/12 bg-[#140B0F] p-6">
            <h2 className="font-serif text-2xl font-normal text-[#F5EFE8]">
              {t.checkout.orderSummary}
            </h2>

            <div className="mt-5 flex gap-4">
              <img
                src={bouquet.imageUrl}
                alt={t.bouquets[draft.bouquetId].name}
                className="h-24 w-20 shrink-0 border border-[#F5EFE8]/10 object-cover brightness-[0.95]"
              />
              <div className="min-w-0 text-sm">
                <p className="font-serif text-xl text-[#F5EFE8]">
                  {t.bouquets[draft.bouquetId].name}
                </p>
                <p className="mt-0.5 text-xs text-[#C4B3A8]">{t.tiers[draft.tier].name}</p>
                <p className="mt-2 text-xs text-[#C4B3A8]">
                  {t.wrappings[draft.wrappingStyle]} · {t.ribbons[draft.ribbonStyle]}
                </p>
              </div>
            </div>

            <dl className="mt-6 space-y-3 border-t border-[#F5EFE8]/10 pt-5 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-[#C4B3A8]">{t.checkout.recipientLabel}</dt>
                <dd className="text-[#F5EFE8]">{draft.recipientName || '—'}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#C4B3A8]">{t.checkout.openingLabel}</dt>
                <dd className="text-[#F5EFE8]">{t.openings[draft.openingStyle].name}</dd>
              </div>
              {(draft.youtubeTrack || draft.previewCustomMusic || draft.musicPreset !== 'none') && (
                <div className="flex justify-between gap-4">
                  <dt className="shrink-0 text-[#C4B3A8]">{t.youtube.musicSummaryLabel}</dt>
                  <dd className="truncate text-right text-[#F5EFE8]">
                    {draft.youtubeTrack
                      ? draft.youtubeTrack.title
                      : draft.previewCustomMusic
                        ? draft.previewCustomMusic.name.replace(/\.[^.]+$/, '')
                        : t.music[draft.musicPreset]}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-[#C4B3A8]">{t.checkout.deliveryLabel}</dt>
                <dd className="text-[#F5EFE8]">
                  {draft.scheduledFor
                    ? new Date(draft.scheduledFor).toLocaleString(locale)
                    : t.checkout.immediateDelivery}
                </dd>
              </div>
              {appliedQuote.discountCents > 0 && (
                <>
                  <div className="flex justify-between gap-4 border-t border-[#F5EFE8]/10 pt-3">
                    <dt className="text-[#C4B3A8]">{t.checkout.subtotalLabel}</dt>
                    <dd className="tabular-nums text-[#F5EFE8]">
                      {formatPrice(appliedQuote.baseAmountCents, 'EUR', locale)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 text-[#D4AF7A]">
                    <dt>{t.checkout.discountLabel} ({appliedQuote.discountCode})</dt>
                    <dd className="tabular-nums">
                      −{formatPrice(appliedQuote.discountCents, 'EUR', locale)}
                    </dd>
                  </div>
                </>
              )}
            </dl>

            <div className="mt-6 flex items-baseline justify-between border-t border-[#F5EFE8]/12 pt-5">
              <span className="text-xs text-[#C4B3A8]">{t.checkout.totalLabel}</span>
              <span className="font-serif text-3xl tabular-nums text-[#D4AF7A]">
                {formatPrice(appliedQuote.finalAmountCents, 'EUR', locale)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
