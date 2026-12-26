import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { PRICING_CONFIG } from '../config/pricing';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { generateGiftToken, generateOrderId, isValidGiftTokenFormat } from '../lib/token';
import { sanitizeCustomBouquet } from '../components/bouquet/three/customBouquetDefaults';
import {
  CustomBouquetDesign,
  GiftCustomizationState,
  GiftPayload,
  GiftRecord,
  GiftStatus,
  Locale,
  OpeningStyleId,
  OrderRecord,
  ThankYouNote,
} from '../types/eterna';

export async function ensureUserProfile(params: {
  uid: string;
  email: string;
  displayName: string;
  preferredLocale: Locale;
}): Promise<void> {
  const ref = doc(db, 'users', params.uid);
  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        uid: params.uid,
        email: params.email,
        displayName: (params.displayName || params.email.split('@')[0] || 'Guest').slice(0, 120),
        preferredLocale: params.preferredLocale,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        preferredLocale: params.preferredLocale,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${params.uid}`);
  }
}

function zonedDateTimeToUtc(localDateTime: string, timeZone: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(localDateTime.trim());
  if (!m) {
    const fallback = new Date(localDateTime);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }
  const [, yStr, moStr, dStr, hStr, miStr] = m;
  const wallUtc = Date.UTC(Number(yStr), Number(moStr) - 1, Number(dStr), Number(hStr), Number(miStr));
  try {
    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
    const parts = dtf.formatToParts(new Date(wallUtc));
    const map: Record<string, number> = {};
    for (const p of parts) {
      if (p.type !== 'literal') map[p.type] = Number(p.value);
    }
    const tzWallUtc = Date.UTC(map.year, map.month - 1, map.day, map.hour, map.minute, map.second || 0);
    const offsetMs = tzWallUtc - wallUtc;
    return new Date(wallUtc - offsetMs);
  } catch {
    const fallback = new Date(localDateTime);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }
}

export async function createOrderAndGift(params: {
  ownerId: string;
  customization: GiftCustomizationState;
  locale: Locale;
  discountCode?: string | null;
  discountCents?: number | null;
  finalAmountCents?: number | null;
  paymentMode?: 'stripe';
  initialStatus?: 'pending_payment';
  orderStatus?: 'pending_payment';
}): Promise<{ token: string; orderId: string }> {
  const {
    ownerId,
    customization,
    locale,
    discountCode,
    discountCents,
    finalAmountCents,
    paymentMode = 'stripe',
    initialStatus = 'pending_payment',
    orderStatus = 'pending_payment',
  } = params;
  const token = generateGiftToken();
  const orderId = generateOrderId();
  const tierConfig = PRICING_CONFIG[customization.tier];

  const scheduledDate =
    tierConfig.allowScheduling && customization.scheduledFor
      ? zonedDateTimeToUtc(customization.scheduledFor, customization.scheduledTimezone || 'UTC')
      : null;
  const validScheduled =
    scheduledDate && !Number.isNaN(scheduledDate.getTime()) && scheduledDate.getTime() > Date.now()
      ? Timestamp.fromDate(scheduledDate)
      : null;

  const validityDays = customization.expiresInDays ?? tierConfig.defaultValidityDays;
  const expiresAt =
    validityDays && validityDays > 0
      ? Timestamp.fromDate(new Date(Date.now() + validityDays * 86400 * 1000))
      : null;

  const hasSessionMedia =
    customization.previewPhotos.length > 0 ||
    Boolean(customization.previewVoiceNote) ||
    Boolean(customization.previewCustomMusic) ||
    Boolean(customization.previewVideo);

  const mediaNotice = hasSessionMedia
    ? locale === 'es'
      ? `Incluye selección de vista previa: ${customization.previewPhotos.length} foto(s)${
          customization.previewVoiceNote ? ', 1 nota de voz' : ''
        }${customization.previewCustomMusic ? ', 1 pista de audio' : ''}${
          customization.previewVideo ? ', 1 vídeo' : ''
        }.`
      : locale === 'de'
        ? `Vorschau-Auswahl: ${customization.previewPhotos.length} Foto(s)${
            customization.previewVoiceNote ? ', 1 Sprachnotiz' : ''
          }${customization.previewCustomMusic ? ', 1 Audiodatei' : ''}${
            customization.previewVideo ? ', 1 Video' : ''
          }.`
        : `Preview selection: ${customization.previewPhotos.length} photo(s)${
            customization.previewVoiceNote ? ', 1 voice note' : ''
          }${customization.previewCustomMusic ? ', 1 audio track' : ''}${
            customization.previewVideo ? ', 1 video' : ''
          }.`
    : null;

  const giftRef = doc(db, 'gifts', token);
  const payloadRef = doc(db, 'gifts', token, 'content', 'payload');
  const orderRef = doc(db, 'orders', orderId);

  const giftData: Record<string, unknown> = {
    token,
    ownerId,
    orderId,
    bouquetId: customization.bouquetId,
    tier: customization.tier,
    openingStyle: customization.openingStyle,
    status: initialStatus as GiftStatus,
    recipientName: customization.recipientName.trim().slice(0, 100) || 'Beloved',
    senderName: customization.senderName.trim().slice(0, 100) || 'With love',
    colorHarmony: customization.colorHarmony,
    wrappingStyle: customization.wrappingStyle,
    ribbonStyle: customization.ribbonStyle,
    backgroundTheme: customization.backgroundTheme,
    visualEffect: customization.visualEffect,
    musicPreset: tierConfig.allowMusic ? customization.musicPreset : 'none',
    hasLetter: tierConfig.allowLetter && customization.letter.trim().length > 0,
    hasVoiceNote: tierConfig.allowVoiceNote && Boolean(customization.previewVoiceNote),
    hasVideo: tierConfig.allowVideo && Boolean(customization.previewVideo),
    photoCount: tierConfig.maxPhotos > 0 ? Math.min(customization.previewPhotos.length, tierConfig.maxPhotos) : 0,
    locale,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (validScheduled) giftData.scheduledFor = validScheduled;
  if (expiresAt) giftData.expiresAt = expiresAt;

  const sanitizedMemories = (customization.memories || [])
    .slice(0, 6)
    .map((m) => ({
      id: m.id.slice(0, 40),
      date: m.date.trim().slice(0, 40),
      title: m.title.trim().slice(0, 80),
      note: m.note.trim().slice(0, 260),
    }))
    .filter((m) => m.title.length > 0 || m.note.length > 0);

  const payloadData: Record<string, unknown> = {
    ownerId,
    dedication: customization.dedication.trim().slice(0, 280),
    letter: tierConfig.allowLetter ? customization.letter.trim().slice(0, 4000) : '',
    musicPreset: tierConfig.allowMusic ? customization.musicPreset : 'none',
    animationStyle: customization.visualEffect,
    updatedAt: serverTimestamp(),
  };
  if (tierConfig.allowLetter) {
    if (customization.letterTitle.trim()) payloadData.letterTitle = customization.letterTitle.trim().slice(0, 140);
    if (customization.letterDate.trim()) payloadData.letterDate = customization.letterDate.trim().slice(0, 60);
    if (customization.letterSignature.trim()) payloadData.letterSignature = customization.letterSignature.trim().slice(0, 100);
    payloadData.letterFont = customization.letterFont;
    payloadData.letterPaper = customization.letterPaper;
  }
  if (tierConfig.allowMusic) {
    if (customization.songDedication.trim()) payloadData.songDedication = customization.songDedication.trim().slice(0, 200);
    payloadData.musicWaitForPlay = Boolean(customization.musicWaitForPlay);
  }
  const yt = customization.youtubeTrack;
  if (yt && /^[a-zA-Z0-9_-]{11}$/.test(yt.videoId)) {
    payloadData.youtubeVideoId = yt.videoId;
    payloadData.youtubeTitle = yt.title.trim().slice(0, 200);
    payloadData.youtubeChannel = yt.channelTitle.trim().slice(0, 120);
    if (yt.thumbnailUrl && yt.thumbnailUrl.startsWith('https://')) {
      payloadData.youtubeThumbnail = yt.thumbnailUrl.slice(0, 300);
    }
    if (yt.duration) {
      payloadData.youtubeDuration = yt.duration.slice(0, 20);
    }
    if (customization.songDedication.trim() && !payloadData.songDedication) {
      payloadData.songDedication = customization.songDedication.trim().slice(0, 200);
    }
  }
  if (customization.closingMessage.trim()) {
    payloadData.closingMessage = customization.closingMessage.trim().slice(0, 400);
  }
  if (sanitizedMemories.length > 0) {
    payloadData.memories = sanitizedMemories;
  }
  if (mediaNotice) payloadData.mediaNotice = mediaNotice.slice(0, 500);

  const safeAmount =
    typeof finalAmountCents === 'number' && Number.isFinite(finalAmountCents) && finalAmountCents >= 50
      ? Math.round(finalAmountCents)
      : tierConfig.amountCents;

  const orderData: Record<string, unknown> = {
    orderId,
    ownerId,
    giftToken: token,
    bouquetId: customization.bouquetId,
    tier: customization.tier,
    amountCents: safeAmount,
    currency: 'EUR' as const,
    paymentMode,
    status: orderStatus,
    recipientName: customization.recipientName.trim().slice(0, 100) || 'Beloved',
    createdAt: serverTimestamp(),
  };

  if (discountCode && discountCode.trim()) {
    orderData.discountCode = discountCode.trim().toUpperCase().slice(0, 32);
    orderData.discountCents = Math.max(0, Math.round(discountCents || 0));
  }

  try {
    const batch = writeBatch(db);
    batch.set(giftRef, giftData);
    batch.set(payloadRef, payloadData);
    batch.set(orderRef, orderData);
    await batch.commit();
    return { token, orderId };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `gifts/${token}`);
  }
}

export async function createPendingOrderAndGift(params: {
  ownerId: string;
  customization: GiftCustomizationState;
  locale: Locale;
  discountCode?: string | null;
  discountCents?: number | null;
  finalAmountCents: number;
}): Promise<{ token: string; orderId: string }> {
  return createOrderAndGift({
    ...params,
    paymentMode: 'stripe',
    initialStatus: 'pending_payment',
    orderStatus: 'pending_payment',
  });
}

export async function markOrderAndGiftPaid(
  token: string,
  orderId: string,
  stripeSessionId: string
): Promise<void> {
  if (!isValidGiftTokenFormat(token)) {
    throw new Error('Invalid gift token.');
  }
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'gifts', token), {
      status: 'active' as GiftStatus,
      updatedAt: serverTimestamp(),
    });
    if (orderId) {
      batch.update(doc(db, 'orders', orderId), {
        status: 'paid',
        stripeSessionId: stripeSessionId.slice(0, 180),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `gifts/${token}`);
  }
}

export async function markOrderFailed(orderId: string, stripeSessionId?: string): Promise<void> {
  if (!orderId) return;
  try {
    const payload: Record<string, unknown> = { status: 'failed' };
    if (stripeSessionId) payload.stripeSessionId = stripeSessionId.slice(0, 180);
    await updateDoc(doc(db, 'orders', orderId), payload);
  } catch {
    // Non-fatal cleanup
  }
}

export async function listUserGifts(ownerId: string): Promise<GiftRecord[]> {
  try {
    const q = query(
      collection(db, 'gifts'),
      where('ownerId', '==', ownerId),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as GiftRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'gifts');
  }
}

export async function listUserOrders(ownerId: string): Promise<OrderRecord[]> {
  try {
    const q = query(
      collection(db, 'orders'),
      where('ownerId', '==', ownerId),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as OrderRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function fetchOrderForOwner(
  orderId: string,
  ownerId: string
): Promise<OrderRecord | null> {
  if (!orderId || !ownerId) return null;
  try {
    const snap = await getDoc(doc(db, 'orders', orderId));
    if (!snap.exists()) return null;
    const order = snap.data() as OrderRecord;
    if (order.ownerId !== ownerId) return null;
    return order;
  } catch {
    return null;
  }
}

export async function updateGiftStatus(token: string, status: GiftStatus): Promise<void> {
  if (!isValidGiftTokenFormat(token)) {
    throw new Error('Invalid gift token.');
  }
  try {
    await updateDoc(doc(db, 'gifts', token), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `gifts/${token}`);
  }
}

export async function updateGiftSchedule(
  token: string,
  scheduledForIso: string | null,
  expiresAtIso: string | null
): Promise<void> {
  if (!isValidGiftTokenFormat(token)) {
    throw new Error('Invalid gift token.');
  }
  try {
    const payload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
      scheduledFor:
        scheduledForIso && !Number.isNaN(new Date(scheduledForIso).getTime())
          ? Timestamp.fromDate(new Date(scheduledForIso))
          : null,
      expiresAt:
        expiresAtIso && !Number.isNaN(new Date(expiresAtIso).getTime())
          ? Timestamp.fromDate(new Date(expiresAtIso))
          : null,
    };
    await updateDoc(doc(db, 'gifts', token), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `gifts/${token}`);
  }
}

export async function updateGiftDetails(
  token: string,
  updates: {
    recipientName: string;
    senderName: string;
    openingStyle: OpeningStyleId;
    dedication: string;
    letter: string;
  }
): Promise<void> {
  if (!isValidGiftTokenFormat(token)) {
    throw new Error('Invalid gift token.');
  }
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'gifts', token), {
      recipientName: updates.recipientName.trim().slice(0, 100) || 'Beloved',
      senderName: updates.senderName.trim().slice(0, 100) || 'With love',
      openingStyle: updates.openingStyle,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'gifts', token, 'content', 'payload'), {
      dedication: updates.dedication.trim().slice(0, 280),
      letter: updates.letter.trim().slice(0, 4000),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `gifts/${token}`);
  }
}

export async function deleteGiftPermanently(token: string): Promise<void> {
  if (!isValidGiftTokenFormat(token)) {
    throw new Error('Invalid gift token.');
  }
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'gifts', token, 'content', 'payload'));
    batch.delete(doc(db, 'gifts', token));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gifts/${token}`);
  }
}

export type RecipientGiftLoadResult =
  | { state: 'ready'; gift: GiftRecord; payload: GiftPayload }
  | { state: 'not_found' }
  | { state: 'revoked'; gift: GiftRecord }
  | { state: 'expired'; gift: GiftRecord }
  | { state: 'scheduled'; gift: GiftRecord; unlocksAt: Date };

export async function fetchGiftForRecipient(token: string): Promise<RecipientGiftLoadResult> {
  if (!isValidGiftTokenFormat(token)) {
    return { state: 'not_found' };
  }

  let gift: GiftRecord | null = null;
  try {
    const giftSnap = await getDoc(doc(db, 'gifts', token));
    if (!giftSnap.exists()) {
      return { state: 'not_found' };
    }
    gift = giftSnap.data() as GiftRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `gifts/${token}`);
  }

  if (gift.status === 'revoked' || gift.status === 'pending_payment') {
    return { state: 'revoked', gift };
  }

  const now = Date.now();
  if (gift.expiresAt && gift.expiresAt.toDate().getTime() <= now) {
    return { state: 'expired', gift };
  }
  if (gift.status === 'expired') {
    return { state: 'expired', gift };
  }
  if (gift.scheduledFor && gift.scheduledFor.toDate().getTime() > now) {
    return { state: 'scheduled', gift, unlocksAt: gift.scheduledFor.toDate() };
  }

  try {
    const payloadSnap = await getDoc(doc(db, 'gifts', token, 'content', 'payload'));
    if (!payloadSnap.exists()) {
      return { state: 'not_found' };
    }
    return { state: 'ready', gift, payload: payloadSnap.data() as GiftPayload };
  } catch {
    // If server clock disagrees slightly with client clock on scheduledFor/expiresAt
    if (gift.scheduledFor && gift.scheduledFor.toDate().getTime() > Date.now() - 60000) {
      return { state: 'scheduled', gift, unlocksAt: gift.scheduledFor.toDate() };
    }
    return { state: 'revoked', gift };
  }
}

export async function fetchGiftForOwner(
  token: string,
  ownerId: string
): Promise<{ gift: GiftRecord; payload: GiftPayload } | null> {
  if (!isValidGiftTokenFormat(token)) return null;
  try {
    const giftSnap = await getDoc(doc(db, 'gifts', token));
    if (!giftSnap.exists()) return null;
    const gift = giftSnap.data() as GiftRecord;
    if (gift.ownerId !== ownerId) return null;
    const payloadSnap = await getDoc(doc(db, 'gifts', token, 'content', 'payload'));
    if (!payloadSnap.exists()) return null;
    return { gift, payload: payloadSnap.data() as GiftPayload };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `gifts/${token}`);
  }
}

export async function saveCustomBouquet(
  token: string,
  design: CustomBouquetDesign | null
): Promise<CustomBouquetDesign | null> {
  if (!isValidGiftTokenFormat(token)) {
    throw new Error('Invalid gift token.');
  }
  const clean = design ? sanitizeCustomBouquet(design) : null;
  try {
    await updateDoc(doc(db, 'gifts', token, 'content', 'payload'), {
      customBouquet: clean,
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `gifts/${token}/content/payload`);
  }
}

export async function submitThankYouNote(
  token: string,
  senderName: string,
  message: string
): Promise<string> {
  if (!isValidGiftTokenFormat(token)) {
    throw new Error('Invalid gift token.');
  }
  const cleanName = senderName.trim().slice(0, 80);
  const cleanMessage = message.trim().slice(0, 600);
  if (!cleanMessage) {
    throw new Error('Please write a message.');
  }
  const noteId = `ty_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  try {
    await setDoc(doc(db, 'gifts', token, 'thankYou', noteId), {
      id: noteId,
      senderName: cleanName || 'Recipient',
      message: cleanMessage,
      createdAt: serverTimestamp(),
    });
    return noteId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `gifts/${token}/thankYou/${noteId}`);
  }
}

export async function listGiftThankYouNotes(token: string): Promise<ThankYouNote[]> {
  if (!isValidGiftTokenFormat(token)) return [];
  try {
    const q = query(
      collection(db, 'gifts', token, 'thankYou'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ThankYouNote);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `gifts/${token}/thankYou`);
  }
}

export async function deleteThankYouNote(token: string, noteId: string): Promise<void> {
  if (!isValidGiftTokenFormat(token) || !noteId) return;
  try {
    await deleteDoc(doc(db, 'gifts', token, 'thankYou', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gifts/${token}/thankYou/${noteId}`);
  }
}
