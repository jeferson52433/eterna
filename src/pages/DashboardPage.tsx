import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  Copy,
  ExternalLink,
  Loader2,
  LogOut,
  MessageSquareHeart,
  Plus,
  Power,
  Receipt,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { ReceiptCard } from '../components/receipt/ReceiptCard';
import { formatPrice } from '../config/pricing';
import { useAuth } from '../context/AuthContext';
import { useLocale } from '../context/LocaleContext';
import { getBouquetById } from '../data/bouquets';
import { getPublicGiftUrl } from '../lib/shareUrl';
import {
  deleteGiftPermanently,
  deleteThankYouNote,
  listGiftThankYouNotes,
  listUserGifts,
  listUserOrders,
  updateGiftSchedule,
  updateGiftStatus,
} from '../services/giftService';
import { GiftRecord, OrderRecord, ThankYouNote } from '../types/eterna';

export function DashboardPage() {
  const { t, locale } = useLocale();
  const { user, authReady, logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'gifts' | 'orders'>('gifts');
  const [gifts, setGifts] = useState<GiftRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GiftRecord | null>(null);
  const [busyToken, setBusyToken] = useState<string | null>(null);
  const [openRepliesToken, setOpenRepliesToken] = useState<string | null>(null);
  const [repliesByToken, setRepliesByToken] = useState<Record<string, ThankYouNote[]>>({});
  const [repliesLoading, setRepliesLoading] = useState<string | null>(null);
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<OrderRecord | null>(null);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [gList, oList] = await Promise.all([
        listUserGifts(user.uid),
        listUserOrders(user.uid),
      ]);
      setGifts(gList);
      setOrders(oList);
    } catch {
      setError(t.dashboard.errorLoad);
    } finally {
      setLoading(false);
    }
  }, [user, t.dashboard.errorLoad]);

  useEffect(() => {
    if (authReady && user) {
      loadData();
    } else if (authReady) {
      setLoading(false);
    }
  }, [authReady, user, loadData]);

  const handleCopy = async (token: string) => {
    const url = getPublicGiftUrl(token);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedToken(token);
      window.setTimeout(() => setCopiedToken(null), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleToggleStatus = async (gift: GiftRecord) => {
    setBusyToken(gift.token);
    setError(null);
    try {
      const next = gift.status === 'active' ? 'revoked' : 'active';
      await updateGiftStatus(gift.token, next);
      setGifts((prev) => prev.map((g) => (g.token === gift.token ? { ...g, status: next } : g)));
    } catch {
      setError(t.dashboard.errorLoad);
    } finally {
      setBusyToken(null);
    }
  };

  const handleClearSchedule = async (gift: GiftRecord) => {
    setBusyToken(gift.token);
    setError(null);
    try {
      const existingExp = gift.expiresAt ? gift.expiresAt.toDate().toISOString() : null;
      await updateGiftSchedule(gift.token, null, existingExp);
      setGifts((prev) =>
        prev.map((g) => (g.token === gift.token ? { ...g, scheduledFor: null } : g))
      );
    } catch {
      setError(t.dashboard.errorLoad);
    } finally {
      setBusyToken(null);
    }
  };

  const handleToggleReplies = async (token: string) => {
    if (openRepliesToken === token) {
      setOpenRepliesToken(null);
      return;
    }
    setOpenRepliesToken(token);
    if (repliesByToken[token]) return;
    setRepliesLoading(token);
    try {
      const notes = await listGiftThankYouNotes(token);
      setRepliesByToken((prev) => ({ ...prev, [token]: notes }));
    } catch {
      setRepliesByToken((prev) => ({ ...prev, [token]: [] }));
    } finally {
      setRepliesLoading(null);
    }
  };

  const handleDeleteReply = async (token: string, noteId: string) => {
    try {
      await deleteThankYouNote(token, noteId);
      setRepliesByToken((prev) => ({
        ...prev,
        [token]: (prev[token] || []).filter((n) => n.id !== noteId),
      }));
    } catch {
      setError(t.dashboard.errorLoad);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyToken(deleteTarget.token);
    setError(null);
    try {
      await deleteGiftPermanently(deleteTarget.token);
      setGifts((prev) => prev.filter((g) => g.token !== deleteTarget.token));
      setDeleteTarget(null);
    } catch {
      setError(t.dashboard.errorLoad);
    } finally {
      setBusyToken(null);
    }
  };

  if (!authReady) {
    return (
      <div className="mx-auto flex max-w-5xl items-center justify-center gap-2 px-5 py-24 text-sm text-[#C4B3A8]">
        <Loader2 className="h-4 w-4 animate-spin text-[#D4AF7A]" />
        <span>{t.dashboard.loading}</span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <h1 className="font-serif text-4xl font-normal text-[#F5EFE8]">{t.dashboard.title}</h1>
        <p className="mt-3 text-sm text-[#C4B3A8]">{t.dashboard.signInPrompt}</p>
        <button
          type="button"
          onClick={() => navigate('/auth?next=/dashboard')}
          className="mt-8 min-h-[46px] bg-[#D4AF7A] px-8 py-3 text-xs font-medium text-[#0A0608]"
        >
          {t.nav.signIn}
        </button>
      </div>
    );
  }

  const getStatusText = (gift: GiftRecord) => {
    if (gift.status === 'pending_payment') return t.dashboard.statusPendingPayment;
    if (gift.status === 'revoked') return t.dashboard.statusRevoked;
    if (gift.expiresAt && gift.expiresAt.toDate().getTime() <= Date.now()) {
      return t.dashboard.statusExpired;
    }
    if (gift.scheduledFor && gift.scheduledFor.toDate().getTime() > Date.now()) {
      return t.dashboard.statusScheduled;
    }
    return t.dashboard.statusActive;
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-col justify-between gap-6 border-b border-[#F5EFE8]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif text-4xl font-normal text-[#F5EFE8]">{t.dashboard.title}</h1>
          <p className="mt-2 text-sm text-[#C4B3A8]">{t.dashboard.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/customize')}
            className="inline-flex min-h-[44px] items-center gap-2 bg-[#D4AF7A] px-5 py-2 text-xs font-medium text-[#0A0608] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.dashboard.createNew}</span>
          </button>
          <button
            type="button"
            onClick={() => logout()}
            className="inline-flex min-h-[44px] items-center gap-2 border border-[#F5EFE8]/20 px-4 py-2 text-xs text-[#C4B3A8] hover:text-[#F5EFE8] whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t.nav.signOut}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex items-center gap-6 border-b border-[#F5EFE8]/10">
        <button
          type="button"
          onClick={() => setTab('gifts')}
          className={`min-h-[44px] pb-3 text-sm transition-colors ${
            tab === 'gifts'
              ? 'border-b border-[#D4AF7A] text-[#D4AF7A]'
              : 'text-[#C4B3A8] hover:text-[#F5EFE8]'
          }`}
        >
          {t.dashboard.giftsTab} <span className="ml-1 tabular-nums text-xs">({gifts.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`min-h-[44px] pb-3 text-sm transition-colors ${
            tab === 'orders'
              ? 'border-b border-[#D4AF7A] text-[#D4AF7A]'
              : 'text-[#C4B3A8] hover:text-[#F5EFE8]'
          }`}
        >
          {t.dashboard.ordersTab}{' '}
          <span className="ml-1 tabular-nums text-xs">({orders.length})</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-center justify-between gap-4 border border-[#9E2A3B] bg-[#2B0D18] p-4 text-xs text-[#F5EFE8]"
        >
          <span>{error}</span>
          <button type="button" onClick={loadData} className="min-h-[36px] shrink-0 underline">
            {t.dashboard.retry}
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-sm text-[#C4B3A8]">
          <Loader2 className="h-4 w-4 animate-spin text-[#D4AF7A]" />
          <span>{t.dashboard.loading}</span>
        </div>
      ) : tab === 'gifts' ? (
        gifts.length === 0 ? (
          <div className="py-20 text-center">
            <h2 className="font-serif text-3xl font-normal text-[#F5EFE8]">
              {t.dashboard.emptyGiftsTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#C4B3A8]">
              {t.dashboard.emptyGiftsBody}
            </p>
            <Link
              to="/bouquets"
              className="mt-6 inline-flex min-h-[44px] items-center bg-[#D4AF7A] px-6 py-2.5 text-xs font-medium text-[#0A0608]"
            >
              {t.home.primaryCta}
            </Link>
          </div>
        ) : (
          <div className="mt-8 divide-y divide-[#F5EFE8]/10 border-y border-[#F5EFE8]/10">
            {gifts.map((gift) => {
              const bouquet = getBouquetById(gift.bouquetId);
              const shareUrl = getPublicGiftUrl(gift.token);
              const encodedUrl = encodeURIComponent(shareUrl);
              const statusText = getStatusText(gift);
              const isScheduledFuture =
                gift.scheduledFor && gift.scheduledFor.toDate().getTime() > Date.now();
              return (
                <div
                  key={gift.token}
                  className="flex flex-col justify-between gap-6 py-6 md:flex-row md:items-center"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={bouquet.imageUrl}
                      alt={t.bouquets[gift.bouquetId].name}
                      loading="lazy"
                      className="h-24 w-20 shrink-0 border border-[#F5EFE8]/10 object-cover brightness-[0.95]"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#C4B3A8]">
                        <span
                          className={
                            gift.status === 'active' ? 'text-[#D4AF7A]' : 'text-[#E3A5B5]'
                          }
                        >
                          {statusText}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{t.tiers[gift.tier].name}</span>
                        <span aria-hidden="true">·</span>
                        <span>{t.openings[gift.openingStyle].name}</span>
                      </div>
                      <h3 className="mt-1 font-serif text-2xl font-normal text-[#F5EFE8]">
                        {t.recipient.forLabel} {gift.recipientName}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#C4B3A8]">
                        {t.bouquets[gift.bouquetId].name}
                        {isScheduledFuture && gift.scheduledFor && (
                          <>
                            {' '}
                            · {t.recipient.unlocksOn}{' '}
                            {gift.scheduledFor.toDate().toLocaleString(locale)}
                          </>
                        )}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-[#C4B3A8]">
                        <a
                          href={`https://wa.me/?text=${encodedUrl}`}
                          target="_blank"
                          rel="noreferrer"
                          className="min-h-[36px] inline-flex items-center underline underline-offset-4 hover:text-[#D4AF7A]"
                        >
                          WhatsApp
                        </a>
                        <a
                          href={`https://t.me/share/url?url=${encodedUrl}`}
                          target="_blank"
                          rel="noreferrer"
                          className="min-h-[36px] inline-flex items-center underline underline-offset-4 hover:text-[#D4AF7A]"
                        >
                          Telegram
                        </a>
                        {isScheduledFuture && (
                          <button
                            type="button"
                            disabled={busyToken === gift.token}
                            onClick={() => handleClearSchedule(gift)}
                            className="min-h-[36px] text-[#D4AF7A] underline underline-offset-4"
                          >
                            {t.dashboard.unlockNow}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleToggleReplies(gift.token)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 text-[#D4AF7A] underline underline-offset-4"
                        >
                          <MessageSquareHeart className="h-3.5 w-3.5" />
                          <span>{t.dashboard.thankYouReplies}</span>
                        </button>
                      </div>
                      {openRepliesToken === gift.token && (
                        <div className="mt-3 border border-[#D4AF7A]/20 bg-[#120A0E] p-3 text-xs">
                          {repliesLoading === gift.token ? (
                            <div className="flex items-center gap-2 text-[#C4B3A8]">
                              <Loader2 className="h-3 w-3 animate-spin text-[#D4AF7A]" />
                              <span>{t.dashboard.loading}</span>
                            </div>
                          ) : (repliesByToken[gift.token] || []).length === 0 ? (
                            <p className="text-[#C4B3A8]">{t.dashboard.thankYouEmpty}</p>
                          ) : (
                            <ul className="space-y-2.5">
                              {(repliesByToken[gift.token] || []).map((note) => (
                                <li
                                  key={note.id}
                                  className="flex items-start justify-between gap-3 border-b border-[#F5EFE8]/10 pb-2 last:border-b-0 last:pb-0"
                                >
                                  <div>
                                    <p className="font-medium text-[#D4AF7A]">{note.senderName}</p>
                                    <p className="mt-0.5 text-[#F5EFE8]">{note.message}</p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteReply(gift.token, note.id)}
                                    aria-label={t.dashboard.deleteGift}
                                    className="shrink-0 p-1 text-[#C4B3A8] hover:text-[#E3A5B5]"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      to={`/studio/${gift.token}`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 bg-[#D4AF7A] px-4 py-2 text-xs font-medium text-[#0A0608] transition-colors hover:bg-[#E2C292] whitespace-nowrap"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{t.dashboard.designBouquet}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleCopy(gift.token)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 border border-[#D4AF7A]/50 px-3.5 py-2 text-xs text-[#D4AF7A] hover:bg-[#D4AF7A] hover:text-[#0A0608] whitespace-nowrap"
                    >
                      {copiedToken === gift.token ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {copiedToken === gift.token ? t.dashboard.copied : t.dashboard.copyLink}
                      </span>
                    </button>
                    <Link
                      to={`/gift/${gift.token}`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 border border-[#F5EFE8]/20 px-3.5 py-2 text-xs text-[#F5EFE8] hover:border-[#D4AF7A] whitespace-nowrap"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>{t.dashboard.openGift}</span>
                    </Link>
                    <button
                      type="button"
                      disabled={busyToken === gift.token}
                      onClick={() => handleToggleStatus(gift)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 border border-[#F5EFE8]/20 px-3.5 py-2 text-xs text-[#C4B3A8] hover:text-[#F5EFE8] whitespace-nowrap"
                    >
                      <Power className="h-3.5 w-3.5" />
                      <span>
                        {gift.status === 'active'
                          ? t.dashboard.deactivate
                          : t.dashboard.reactivate}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={busyToken === gift.token}
                      onClick={() => setDeleteTarget(gift)}
                      aria-label={t.dashboard.deleteGift}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#9E2A3B]/60 px-3 py-2 text-xs text-[#E3A5B5] hover:bg-[#9E2A3B] hover:text-[#F5EFE8]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : orders.length === 0 ? (
        <div className="py-20 text-center">
          <h2 className="font-serif text-3xl font-normal text-[#F5EFE8]">
            {t.dashboard.emptyOrdersTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#C4B3A8]">
            {t.dashboard.emptyOrdersBody}
          </p>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#F5EFE8]/15 text-xs text-[#C4B3A8]">
                <th className="py-3 font-normal">{t.checkout.orderRef}</th>
                <th className="py-3 font-normal">{t.checkout.bouquetLabel}</th>
                <th className="py-3 font-normal">{t.checkout.recipientLabel}</th>
                <th className="py-3 font-normal">{t.checkout.tierLabel}</th>
                <th className="py-3 text-right font-normal">{t.checkout.totalLabel}</th>
                <th className="py-3 text-right font-normal">{t.dashboard.designBouquet}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5EFE8]/10">
              {orders.map((order) => (
                <tr key={order.orderId} className="text-[#F5EFE8]">
                  <td className="py-4 font-mono text-xs tabular-nums text-[#C4B3A8]">
                    {order.orderId}
                    <span className="ml-2 text-[#D4AF7A]">
                      {order.status === 'paid' || order.status === 'demo_completed'
                        ? t.receipt.statusPaidTest
                        : order.status === 'pending_payment'
                          ? t.receipt.statusPending
                          : t.receipt.statusFailed}
                    </span>
                    {order.discountCode && (
                      <span className="ml-2 text-[#E8DFD3]">({order.discountCode})</span>
                    )}
                  </td>
                  <td className="py-4">{t.bouquets[order.bouquetId]?.name ?? order.bouquetId}</td>
                  <td className="py-4">{order.recipientName}</td>
                  <td className="py-4 text-[#C4B3A8]">{t.tiers[order.tier].name}</td>
                  <td className="py-4 text-right tabular-nums text-[#D4AF7A]">
                    {formatPrice(order.amountCents, order.currency, locale)}
                  </td>
                  <td className="py-4 text-right">
                    <div className="inline-flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedReceiptOrder(order)}
                        className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#F5EFE8]/25 px-3 text-xs text-[#F5EFE8] hover:border-[#D4AF7A] hover:text-[#D4AF7A] whitespace-nowrap"
                      >
                        <Receipt className="h-3 w-3" />
                        <span>{t.dashboard.ordersReceiptBtn}</span>
                      </button>
                      <Link
                        to={`/studio/${order.giftToken}`}
                        className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#D4AF7A]/50 px-3 text-xs text-[#D4AF7A] hover:bg-[#D4AF7A] hover:text-[#0A0608] whitespace-nowrap"
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>{t.dashboard.designBouquet}</span>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Permanent Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-5"
        >
          <div className="w-full max-w-md border border-[#F5EFE8]/20 bg-[#140B0F] p-6 sm:p-8">
            <h2 className="font-serif text-3xl font-normal text-[#F5EFE8]">
              {t.dashboard.confirmDeleteTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#C4B3A8]">
              {t.dashboard.confirmDeleteBody}
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-[44px] border border-[#F5EFE8]/20 px-5 py-2 text-xs text-[#F5EFE8]"
              >
                {t.dashboard.cancel}
              </button>
              <button
                type="button"
                disabled={busyToken === deleteTarget.token}
                onClick={handleConfirmDelete}
                className="inline-flex min-h-[44px] items-center gap-2 bg-[#9E2A3B] px-5 py-2 text-xs font-medium text-[#F5EFE8] disabled:opacity-50"
              >
                {busyToken === deleteTarget.token && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {t.dashboard.confirmDeleteAction}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Receipt Modal in My Gifts */}
      {selectedReceiptOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 px-4 py-8"
          onClick={() => setSelectedReceiptOrder(null)}
        >
          <div
            className="relative w-full max-w-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedReceiptOrder(null)}
                aria-label={t.dashboard.closeReceipt}
                className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#F5EFE8]/20 bg-[#0A0608] px-3 text-xs text-[#C4B3A8] hover:border-[#D4AF7A] hover:text-[#F5EFE8]"
              >
                <X className="h-3.5 w-3.5" />
                <span>{t.dashboard.closeReceipt}</span>
              </button>
            </div>
            <ReceiptCard
              orderId={selectedReceiptOrder.orderId}
              createdAt={
                selectedReceiptOrder.createdAt?.toDate
                  ? selectedReceiptOrder.createdAt.toDate()
                  : null
              }
              tier={selectedReceiptOrder.tier}
              bouquetId={selectedReceiptOrder.bouquetId}
              bouquetName={
                t.bouquets[selectedReceiptOrder.bouquetId]?.name ??
                selectedReceiptOrder.bouquetId
              }
              recipientName={selectedReceiptOrder.recipientName}
              amountCents={selectedReceiptOrder.amountCents}
              discountCode={selectedReceiptOrder.discountCode ?? null}
              discountCents={selectedReceiptOrder.discountCents ?? 0}
              currency={selectedReceiptOrder.currency}
              paymentMode={selectedReceiptOrder.paymentMode}
              status={selectedReceiptOrder.status}
              giftToken={selectedReceiptOrder.giftToken}
            />
          </div>
        </div>
      )}
    </div>
  );
}
