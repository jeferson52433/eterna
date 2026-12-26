import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import Stripe from 'stripe';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type TierKey = 'essential' | 'premium' | 'ultimate';

const SERVER_PRICING_EUR_CENTS: Record<TierKey, { amountCents: number; name: string }> = {
  essential: { amountCents: 399, name: 'ETERNA Essential' },
  premium: { amountCents: 799, name: 'ETERNA Premium' },
  ultimate: { amountCents: 1299, name: 'ETERNA Ultimate' },
};

const DEFAULT_DISCOUNT_CODES: Record<string, number> = {
  ETERNA10: 10,
  AMOR15: 15,
  LANZAMIENTO20: 20,
};

function getDiscountPercent(codeRaw: string): { code: string; percent: number } | null {
  const code = codeRaw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!code || code.length < 3 || code.length > 32) return null;
  let table: Record<string, number> = { ...DEFAULT_DISCOUNT_CODES };
  const rawJson = process.env.DISCOUNT_CODES_JSON?.trim();
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      for (const [k, v] of Object.entries(parsed)) {
        const pct = Number(v);
        if (Number.isFinite(pct) && pct >= 1 && pct <= 90) {
          table[k.trim().toUpperCase()] = Math.round(pct);
        }
      }
    } catch {
      console.warn('[Discounts] Invalid DISCOUNT_CODES_JSON ignored.');
    }
  }
  const percent = table[code];
  if (!percent) return null;
  return { code, percent };
}

function computeOrderTotals(tier: TierKey, discountCodeRaw?: string): {
  baseAmountCents: number;
  discountCode: string | null;
  discountPercent: number;
  discountCents: number;
  finalAmountCents: number;
} {
  const baseAmountCents = SERVER_PRICING_EUR_CENTS[tier].amountCents;
  const matched = discountCodeRaw ? getDiscountPercent(discountCodeRaw) : null;
  if (!matched) {
    return {
      baseAmountCents,
      discountCode: null,
      discountPercent: 0,
      discountCents: 0,
      finalAmountCents: baseAmountCents,
    };
  }
  const rawDiscount = Math.round((baseAmountCents * matched.percent) / 100);
  // Keep final charge >= €0.50 to satisfy Stripe minimum EUR amount
  const finalAmountCents = Math.max(50, baseAmountCents - rawDiscount);
  return {
    baseAmountCents,
    discountCode: matched.code,
    discountPercent: matched.percent,
    discountCents: baseAmountCents - finalAmountCents,
    finalAmountCents,
  };
}

function readStripeConfig(): {
  stripe: Stripe | null;
  mode: 'live' | 'test' | 'unconfigured' | 'invalid_format';
  webhookConfigured: boolean;
} {
  const key = (process.env.STRIPE_SECRET_KEY || '').trim().replace(/^['"]|['"]$/g, '');
  const webhookSecret = (process.env.STRIPE_WEBHOOK_SECRET || '').trim();
  if (!key) {
    return { stripe: null, mode: 'unconfigured', webhookConfigured: Boolean(webhookSecret) };
  }
  if (key.startsWith('sk_live_') || key.startsWith('rk_live_')) {
    return {
      stripe: new Stripe(key),
      mode: 'live',
      webhookConfigured: Boolean(webhookSecret),
    };
  }
  if (key.startsWith('sk_test_') || key.startsWith('rk_test_')) {
    return {
      stripe: new Stripe(key),
      mode: 'test',
      webhookConfigured: Boolean(webhookSecret),
    };
  }
  return { stripe: null, mode: 'invalid_format', webhookConfigured: Boolean(webhookSecret) };
}

interface VerifiedPaymentRecord {
  sessionId: string;
  giftToken: string;
  orderId: string;
  ownerId: string;
  tier: TierKey;
  bouquetId?: string;
  recipientName?: string;
  discountCode?: string | null;
  discountCents?: number;
  amountTotal: number;
  currency: string;
  status: 'paid' | 'pending' | 'failed';
  verifiedBy: 'webhook' | 'retrieve';
  paidAt?: string | null;
  updatedAt: number;
}

const processedWebhookEvents = new Set<string>();
const verifiedPaymentStore = new Map<string, VerifiedPaymentRecord>();

function readFirebaseWebApiKey(): string {
  try {
    const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf-8')) as { apiKey?: string };
      return parsed.apiKey || '';
    }
  } catch {
    // ignore
  }
  return process.env.FIREBASE_WEB_API_KEY || '';
}

async function verifyFirebaseIdToken(
  req: express.Request
): Promise<{ uid: string; email: string; emailVerified: boolean } | null> {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const idToken = authHeader.slice(7).trim();
  if (!idToken || idToken.length > 4096) return null;
  const webApiKey = readFirebaseWebApiKey();
  if (!webApiKey) return null;
  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(webApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const u = data.users?.[0];
    if (!u?.localId) return null;
    return {
      uid: u.localId,
      email: u.email || '',
      emailVerified: Boolean(u.emailVerified),
    };
  } catch {
    return null;
  }
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSafeRequestOrigin(req: express.Request): string {
  const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.get('host') || 'localhost:3000';
  const safeProto = proto === 'http' || proto === 'https' ? proto : 'https';
  return `${safeProto}://${host}`;
}

interface YouTubeTrackResult {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  duration: string | null;
}

const YT_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;
const CACHE_TTL_MS = 30 * 60 * 1000;
const CACHE_MAX_ENTRIES = 100;
const searchCache = new Map<string, { ts: number; results: YouTubeTrackResult[] }>();

function readYouTubeApiKey(): string {
  const raw = process.env.YOUTUBE_API_KEY || '';
  return raw.trim().replace(/^['"]|['"]$/g, '');
}

function sanitizeLogText(text: string, secret: string): string {
  if (!text) return '';
  let out = text;
  if (secret) {
    out = out.split(secret).join('[REDACTED]');
  }
  return out.replace(/AIza[0-9A-Za-z_-]{20,}/g, '[REDACTED]');
}

// Simple sliding-window per-IP rate limiter (20 searches / minute)
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 20;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (rateBuckets.size > 200) {
    for (const [key, timestamps] of rateBuckets.entries()) {
      const fresh = timestamps.filter((t) => now - t < RATE_WINDOW_MS);
      if (fresh.length === 0) rateBuckets.delete(key);
      else rateBuckets.set(key, fresh);
    }
  }
  const hits = (rateBuckets.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (hits.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, hits);
    return true;
  }
  hits.push(now);
  rateBuckets.set(ip, hits);
  return false;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'");
}

function formatIsoDuration(iso?: string): string | null {
  if (!iso || typeof iso !== 'string') return null;
  const match = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return null;
  const hours = Number(match[1] || 0);
  const mins = Number(match[2] || 0);
  const secs = Number(match[3] || 0);
  if (hours === 0 && mins === 0 && secs === 0) return null;
  const ss = String(secs).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${ss}`;
  }
  return `${mins}:${ss}`;
}

function pickSafeThumbnail(thumbnails: Record<string, { url?: string }> | undefined): string {
  const candidate =
    thumbnails?.medium?.url ||
    thumbnails?.high?.url ||
    thumbnails?.default?.url ||
    '';
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' && (parsed.hostname.endsWith('ytimg.com') || parsed.hostname.endsWith('ggpht.com'))) {
      return parsed.toString();
    }
  } catch {
    // ignore invalid URL
  }
  return '';
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Stripe webhook MUST receive raw body BEFORE express.json parses it
  app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), (req, res) => {
    const cfg = readStripeConfig();
    const webhookSecret = (process.env.STRIPE_WEBHOOK_SECRET || '').trim();
    if (!cfg.stripe || !webhookSecret) {
      res.status(400).json({
        error: 'WEBHOOK_NOT_CONFIGURED',
        message: 'Stripe webhook secret or key is not configured on the server.',
      });
      return;
    }

    const sig = req.headers['stripe-signature'];
    if (!sig || typeof sig !== 'string') {
      res.status(400).json({ error: 'MISSING_SIGNATURE' });
      return;
    }

    let event: Stripe.Event;
    try {
      event = cfg.stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err) {
      console.error('[Stripe Webhook] Signature verification failed:', err instanceof Error ? err.message : String(err));
      res.status(400).json({ error: 'INVALID_SIGNATURE' });
      return;
    }

    if (processedWebhookEvents.has(event.id)) {
      res.json({ received: true, duplicate: true });
      return;
    }

    if (
      event.type === 'checkout.session.completed' ||
      event.type === 'checkout.session.async_payment_succeeded' ||
      event.type === 'checkout.session.async_payment_failed' ||
      event.type === 'checkout.session.expired'
    ) {
      const session = event.data.object as Stripe.Checkout.Session;
      const meta = session.metadata || {};
      const giftToken = meta.giftToken || '';
      const orderId = meta.orderId || '';
      const ownerId = meta.ownerId || '';
      const rawTier = meta.tier as TierKey;
      const tier: TierKey = rawTier && rawTier in SERVER_PRICING_EUR_CENTS ? rawTier : 'essential';

      const isPaid =
        (event.type === 'checkout.session.completed' && session.payment_status === 'paid') ||
        event.type === 'checkout.session.async_payment_succeeded';
      const isFailed =
        event.type === 'checkout.session.async_payment_failed' ||
        event.type === 'checkout.session.expired';

      if (session.id && giftToken && orderId && ownerId) {
        verifiedPaymentStore.set(session.id, {
          sessionId: session.id,
          giftToken,
          orderId,
          ownerId,
          tier,
          bouquetId: meta.bouquetId || '',
          recipientName: meta.recipientName || '',
          discountCode: meta.discountCode || null,
          discountCents: Number(meta.discountCents || 0) || 0,
          amountTotal: session.amount_total ?? 0,
          currency: (session.currency || 'eur').toUpperCase(),
          status: isPaid ? 'paid' : isFailed ? 'failed' : 'pending',
          verifiedBy: 'webhook',
          paidAt: isPaid ? new Date().toISOString() : null,
          updatedAt: Date.now(),
        });
      }
      console.log('[Stripe Webhook] Processed event:', { eventId: event.id, type: event.type, sessionId: session.id, isPaid });
    }

    processedWebhookEvents.add(event.id);
    if (processedWebhookEvents.size > 5000) {
      const first = processedWebhookEvents.values().next().value;
      if (first) processedWebhookEvents.delete(first);
    }

    res.json({ received: true });
  });

  app.use(express.json({ limit: '1mb' }));

  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, mode: isProd ? 'production' : 'development' });
  });

  // Safe configuration probe (never exposes the key value)
  app.get('/api/youtube/status', (_req, res) => {
    res.json({ configured: Boolean(readYouTubeApiKey()) });
  });

  // Secure server-side YouTube Data API v3 search proxy
  app.get('/api/youtube/search', async (req, res) => {
    const apiKey = readYouTubeApiKey();
    if (!apiKey) {
      console.error('[YouTube Search] YOUTUBE_API_KEY is not configured in the server environment.');
      res.status(503).json({
        error: 'YOUTUBE_API_KEY_NOT_CONFIGURED',
        message: 'Music search is temporarily unavailable.',
      });
      return;
    }

    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'RATE_LIMITED',
        message: 'Too many searches in a short time. Please wait a moment and try again.',
      });
      return;
    }

    const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (rawQuery.length < 2 || rawQuery.length > 100) {
      res.status(400).json({
        error: 'INVALID_QUERY',
        message: 'Please enter between 2 and 100 characters to search.',
      });
      return;
    }

    const cacheKey = rawQuery.toLowerCase();
    const cached = searchCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      res.json({ results: cached.results, cached: true });
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
      const searchParams = new URLSearchParams({
        part: 'snippet',
        type: 'video',
        videoEmbeddable: 'true',
        safeSearch: 'moderate',
        order: 'relevance',
        maxResults: '6',
        q: rawQuery,
        key: apiKey,
      });

      const searchResp = await fetch(`https://www.googleapis.com/youtube/v3/search?${searchParams.toString()}`, {
        signal: controller.signal,
      });

      if (!searchResp.ok) {
        const errBody = await searchResp.json().catch(() => ({})) as {
          error?: {
            errors?: Array<{ reason?: string; message?: string; domain?: string }>;
            details?: Array<{ reason?: string; metadata?: Record<string, string> }>;
            status?: string;
            message?: string;
          };
        };
        const errorReasons = (errBody?.error?.errors || []).map((e) => e.reason).filter(Boolean) as string[];
        const detailReasons = (errBody?.error?.details || []).map((d) => d.reason).filter(Boolean) as string[];
        const allReasons = new Set([...errorReasons, ...detailReasons]);
        const safeMsg = sanitizeLogText(errBody?.error?.message || '', apiKey);

        // Log the exact sanitized failure reason on the server (never prints the secret key)
        console.error('[YouTube Search Error]', {
          query: rawQuery,
          httpStatus: searchResp.status,
          apiStatus: errBody?.error?.status || null,
          errorReasons,
          detailReasons,
          message: safeMsg,
        });

        if (allReasons.has('quotaExceeded') || allReasons.has('dailyLimitExceeded')) {
          res.status(429).json({
            error: 'YOUTUBE_QUOTA_EXCEEDED',
            message: 'Music search quota reached. Please try again later.',
          });
          return;
        }
        if (allReasons.has('accessNotConfigured') || allReasons.has('SERVICE_DISABLED')) {
          res.status(502).json({
            error: 'YOUTUBE_API_DISABLED',
            message: 'Music search is temporarily unavailable.',
          });
          return;
        }
        if (
          allReasons.has('ipRefererBlocked') ||
          allReasons.has('refererBlocked') ||
          allReasons.has('API_KEY_HTTP_REFERRER_BLOCKED')
        ) {
          res.status(502).json({
            error: 'YOUTUBE_KEY_REFERRER_BLOCKED',
            message: 'Music search is temporarily unavailable.',
          });
          return;
        }
        if (allReasons.has('API_KEY_IP_ADDRESS_BLOCKED')) {
          res.status(502).json({
            error: 'YOUTUBE_KEY_IP_BLOCKED',
            message: 'Music search is temporarily unavailable.',
          });
          return;
        }
        if (allReasons.has('API_KEY_SERVICE_BLOCKED')) {
          res.status(502).json({
            error: 'YOUTUBE_KEY_RESTRICTED',
            message: 'Music search is temporarily unavailable.',
          });
          return;
        }
        if (allReasons.has('keyInvalid') || allReasons.has('API_KEY_INVALID')) {
          res.status(502).json({
            error: 'YOUTUBE_KEY_INVALID',
            message: 'Music search is temporarily unavailable.',
          });
          return;
        }
        if (searchResp.status === 403 || searchResp.status === 401) {
          res.status(502).json({
            error: 'YOUTUBE_FORBIDDEN',
            message: 'Music search is temporarily unavailable.',
          });
          return;
        }
        res.status(502).json({
          error: 'YOUTUBE_API_ERROR',
          message: 'Music search is temporarily unavailable.',
        });
        return;
      }

      const searchData = await searchResp.json() as {
        items?: Array<{
          id?: { videoId?: string };
          snippet?: {
            title?: string;
            channelTitle?: string;
            thumbnails?: Record<string, { url?: string }>;
          };
        }>;
      };

      const rawItems = (searchData.items || []).filter(
        (item) => item.id?.videoId && YT_ID_REGEX.test(item.id.videoId)
      );

      if (rawItems.length === 0) {
        res.json({ results: [], cached: false });
        return;
      }

      const videoIds = rawItems.map((i) => i.id!.videoId!).join(',');
      const detailsMap = new Map<string, { duration: string | null; embeddable: boolean }>();

      const videosParams = new URLSearchParams({
        part: 'contentDetails,status',
        id: videoIds,
        key: apiKey,
      });

      const detailsResp = await fetch(`https://www.googleapis.com/youtube/v3/videos?${videosParams.toString()}`, {
        signal: controller.signal,
      });

      if (detailsResp.ok) {
        const detailsData = await detailsResp.json() as {
          items?: Array<{
            id?: string;
            contentDetails?: { duration?: string };
            status?: { embeddable?: boolean; uploadStatus?: string };
          }>;
        };
        for (const v of detailsData.items || []) {
          if (v.id && YT_ID_REGEX.test(v.id)) {
            const embeddable = v.status?.embeddable !== false && v.status?.uploadStatus !== 'rejected';
            detailsMap.set(v.id, {
              duration: formatIsoDuration(v.contentDetails?.duration),
              embeddable,
            });
          }
        }
      } else {
        console.warn('[YouTube Videos Details Warning]', {
          httpStatus: detailsResp.status,
          query: rawQuery,
        });
      }

      const results: YouTubeTrackResult[] = [];
      for (const item of rawItems) {
        const videoId = item.id!.videoId!;
        const detail = detailsMap.get(videoId);
        if (detail && !detail.embeddable) continue;
        results.push({
          videoId,
          title: decodeHtmlEntities(item.snippet?.title || 'Untitled Video'),
          channelTitle: decodeHtmlEntities(item.snippet?.channelTitle || ''),
          thumbnailUrl: pickSafeThumbnail(item.snippet?.thumbnails),
          duration: detail?.duration || null,
        });
      }

      if (searchCache.size >= CACHE_MAX_ENTRIES) {
        const oldestKey = searchCache.keys().next().value;
        if (oldestKey) searchCache.delete(oldestKey);
      }
      searchCache.set(cacheKey, { ts: Date.now(), results });

      res.json({ results, cached: false });
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      console.error('[YouTube Search Exception]', {
        query: rawQuery,
        timeout: isTimeout,
        message: sanitizeLogText(err instanceof Error ? err.message : String(err), apiKey),
      });
      res.status(isTimeout ? 504 : 502).json({
        error: isTimeout ? 'YOUTUBE_TIMEOUT' : 'YOUTUBE_NETWORK_ERROR',
        message: isTimeout
          ? 'YouTube search timed out. Please try again.'
          : 'Could not reach YouTube right now. Please check your connection.',
      });
    } finally {
      clearTimeout(timeoutId);
    }
  });

  // Validate pasted YouTube URL and verify embeddability via official YouTube oEmbed (no API key required)
  app.get('/api/youtube/validate', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        valid: false,
        error: 'RATE_LIMITED',
        message: 'Too many requests. Please wait a moment.',
      });
      return;
    }

    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    const allowedHosts = new Set([
      'youtube.com',
      'www.youtube.com',
      'm.youtube.com',
      'music.youtube.com',
      'youtube-nocookie.com',
      'www.youtube-nocookie.com',
      'youtu.be',
    ]);

    let videoId: string | null = null;
    try {
      const normalized = /^https?:\/\//i.test(rawUrl)
        ? rawUrl
        : /^(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\//i.test(rawUrl)
          ? `https://${rawUrl}`
          : rawUrl;
      const parsed = new URL(normalized);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        const host = parsed.hostname.toLowerCase();
        if (allowedHosts.has(host)) {
          if (host === 'youtu.be') {
            videoId = parsed.pathname.split('/').filter(Boolean)[0] || null;
          } else {
            const parts = parsed.pathname.split('/').filter(Boolean);
            if (parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live') {
              videoId = parts[1] || null;
            } else {
              videoId = parsed.searchParams.get('v') || null;
            }
          }
        }
      }
    } catch {
      videoId = null;
    }

    if (!videoId || !YT_ID_REGEX.test(videoId)) {
      res.status(400).json({
        valid: false,
        error: 'INVALID_YOUTUBE_URL',
        message: 'Invalid YouTube link.',
      });
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);
    try {
      const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
      const oembedResp = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`,
        { signal: controller.signal }
      );

      if (oembedResp.status === 401 || oembedResp.status === 403) {
        res.status(403).json({
          valid: false,
          embeddable: false,
          error: 'NOT_EMBEDDABLE',
          message: 'This video cannot be played outside YouTube.',
        });
        return;
      }
      if (oembedResp.status === 404) {
        res.status(404).json({
          valid: false,
          error: 'NOT_FOUND',
          message: 'Video not found.',
        });
        return;
      }
      if (!oembedResp.ok) {
        res.status(502).json({
          valid: false,
          error: 'UNAVAILABLE',
          message: 'Could not verify the video right now.',
        });
        return;
      }

      const oembed = (await oembedResp.json()) as {
        title?: string;
        author_name?: string;
        thumbnail_url?: string;
      };

      let safeThumb = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
      if (oembed.thumbnail_url) {
        try {
          const tUrl = new URL(oembed.thumbnail_url);
          if (tUrl.protocol === 'https:' && (tUrl.hostname.endsWith('ytimg.com') || tUrl.hostname.endsWith('ggpht.com'))) {
            safeThumb = tUrl.toString();
          }
        } catch {
          // keep default thumbnail
        }
      }

      let duration: string | null = null;
      const apiKey = readYouTubeApiKey();
      if (apiKey) {
        try {
          const vParams = new URLSearchParams({
            part: 'status,contentDetails',
            id: videoId,
            key: apiKey,
          });
          const vResp = await fetch(`https://www.googleapis.com/youtube/v3/videos?${vParams.toString()}`, {
            signal: controller.signal,
          });
          if (vResp.ok) {
            const vData = (await vResp.json()) as {
              items?: Array<{ status?: { embeddable?: boolean }; contentDetails?: { duration?: string } }>;
            };
            const item = vData.items?.[0];
            if (item?.status?.embeddable === false) {
              res.status(403).json({
                valid: false,
                embeddable: false,
                error: 'NOT_EMBEDDABLE',
                message: 'This video cannot be played outside YouTube.',
              });
              return;
            }
            duration = formatIsoDuration(item?.contentDetails?.duration);
          }
        } catch {
          // Fall back smoothly to verified oEmbed metadata
        }
      }

      res.json({
        valid: true,
        embeddable: true,
        track: {
          videoId,
          title: decodeHtmlEntities(oembed.title || 'YouTube Video').slice(0, 200),
          channelTitle: decodeHtmlEntities(oembed.author_name || 'YouTube').slice(0, 120),
          thumbnailUrl: safeThumb,
          duration,
        },
      });
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      console.error('[YouTube Validate Exception]', {
        videoId,
        timeout: isTimeout,
        message: err instanceof Error ? err.message : String(err),
      });
      res.status(isTimeout ? 504 : 502).json({
        valid: false,
        error: 'UNAVAILABLE',
        message: 'Could not verify the video right now.',
      });
    } finally {
      clearTimeout(timeoutId);
    }
  });

  // Safe payments & email configuration probe (never exposes secrets)
  app.get('/api/payments/status', (_req, res) => {
    const cfg = readStripeConfig();
    const emailConfigured = Boolean(process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim());
    res.json({
      stripeConfigured: Boolean(cfg.stripe),
      stripeMode: cfg.mode,
      webhookConfigured: cfg.webhookConfigured,
      emailConfigured,
      currency: 'EUR',
      pricingCents: {
        essential: SERVER_PRICING_EUR_CENTS.essential.amountCents,
        premium: SERVER_PRICING_EUR_CENTS.premium.amountCents,
        ultimate: SERVER_PRICING_EUR_CENTS.ultimate.amountCents,
      },
    });
  });

  // Server-authoritative discount code validation & total calculation
  app.post('/api/payments/validate-discount', (req, res) => {
    const rawTier = typeof req.body?.tier === 'string' ? req.body.tier : '';
    const tier: TierKey | null =
      rawTier === 'essential' || rawTier === 'premium' || rawTier === 'ultimate' ? rawTier : null;
    if (!tier) {
      res.status(400).json({ error: 'INVALID_TIER', message: 'Invalid tier.' });
      return;
    }
    const rawCode = typeof req.body?.code === 'string' ? req.body.code : '';
    const totals = computeOrderTotals(tier, rawCode);
    const valid = Boolean(rawCode.trim()) ? Boolean(totals.discountCode) : true;
    res.json({
      tier,
      valid,
      ...totals,
      currency: 'EUR',
    });
  });

  // Stripe Checkout Session creation (requires valid Stripe secret key)
  app.post('/api/payments/create-checkout-session', async (req, res) => {
    const user = await verifyFirebaseIdToken(req);
    if (!user) {
      res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Authentication required to start checkout.',
      });
      return;
    }

    const rawTier = typeof req.body?.tier === 'string' ? req.body.tier : '';
    const tier: TierKey | null =
      rawTier === 'essential' || rawTier === 'premium' || rawTier === 'ultimate' ? rawTier : null;
    if (!tier) {
      res.status(400).json({ error: 'INVALID_TIER', message: 'Invalid tier selected.' });
      return;
    }

    const giftToken = typeof req.body?.giftToken === 'string' ? req.body.giftToken.trim() : '';
    const orderId = typeof req.body?.orderId === 'string' ? req.body.orderId.trim() : '';
    const discountCodeRaw = typeof req.body?.discountCode === 'string' ? req.body.discountCode : '';
    const locale = req.body?.locale === 'es' || req.body?.locale === 'de' ? req.body.locale : 'en';

    if (!/^[a-zA-Z0-9_-]{32,128}$/.test(giftToken) || !/^[a-zA-Z0-9_-]{6,128}$/.test(orderId)) {
      res.status(400).json({ error: 'INVALID_ORDER_REF', message: 'Invalid gift or order identifier.' });
      return;
    }

    const totals = computeOrderTotals(tier, discountCodeRaw);
    const cfg = readStripeConfig();

    if (!cfg.stripe) {
      res.status(503).json({
        error: 'STRIPE_NOT_CONFIGURED',
        message: 'Stripe payment gateway is not configured with a valid secret key on the server.',
      });
      return;
    }

    const bouquetId = typeof req.body?.bouquetId === 'string' ? req.body.bouquetId.trim().slice(0, 40) : '';
    const recipientName = typeof req.body?.recipientName === 'string' ? req.body.recipientName.trim().slice(0, 100) : '';

    try {
      const origin = getSafeRequestOrigin(req);
      const idempotencyKey = crypto
        .createHash('sha256')
        .update(`eterna:${orderId}:${giftToken}:${totals.finalAmountCents}`)
        .digest('hex');

      const session = await cfg.stripe.checkout.sessions.create(
        {
          mode: 'payment',
          customer_email: user.email || undefined,
          locale: locale === 'es' ? 'es' : locale === 'de' ? 'de' : 'en',
          line_items: [
            {
              quantity: 1,
              price_data: {
                currency: 'eur',
                unit_amount: totals.finalAmountCents,
                product_data: {
                  name: SERVER_PRICING_EUR_CENTS[tier].name,
                  description: totals.discountCode
                    ? `Digital floral gift · Code ${totals.discountCode} (-${totals.discountPercent}%)`
                    : 'Private digital floral gift experience',
                },
              },
            },
          ],
          metadata: {
            giftToken,
            orderId,
            ownerId: user.uid,
            tier,
            bouquetId,
            recipientName,
            discountCode: totals.discountCode || '',
            discountCents: String(totals.discountCents),
          },
          success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}&token=${encodeURIComponent(giftToken)}&order=${encodeURIComponent(orderId)}`,
          cancel_url: `${origin}/checkout/cancelled?token=${encodeURIComponent(giftToken)}&order=${encodeURIComponent(orderId)}`,
        },
        { idempotencyKey }
      );

      verifiedPaymentStore.set(session.id, {
        sessionId: session.id,
        giftToken,
        orderId,
        ownerId: user.uid,
        tier,
        bouquetId,
        recipientName,
        discountCode: totals.discountCode,
        discountCents: totals.discountCents,
        amountTotal: totals.finalAmountCents,
        currency: 'EUR',
        status: 'pending',
        verifiedBy: 'retrieve',
        paidAt: null,
        updatedAt: Date.now(),
      });

      res.json({
        sessionId: session.id,
        url: session.url,
        mode: cfg.mode,
        pricing: totals,
        currency: 'EUR',
      });
    } catch (err) {
      console.error('[Stripe Checkout Error]', err instanceof Error ? err.message : String(err));
      res.status(502).json({
        error: 'STRIPE_CHECKOUT_ERROR',
        message: 'Could not initialize Stripe checkout session.',
      });
    }
  });

  // Verify Stripe Checkout Session ownership & payment status (webhook store first, then Stripe retrieve)
  app.get('/api/payments/session/:sessionId', async (req, res) => {
    const user = await verifyFirebaseIdToken(req);
    if (!user) {
      res.status(401).json({ error: 'UNAUTHORIZED' });
      return;
    }

    const sessionId = typeof req.params.sessionId === 'string' ? req.params.sessionId.trim() : '';
    if (!/^cs_[a-zA-Z0-9_]{8,180}$/.test(sessionId)) {
      res.status(400).json({ error: 'INVALID_SESSION_ID' });
      return;
    }

    const cached = verifiedPaymentStore.get(sessionId);
    if (cached && cached.ownerId !== user.uid) {
      res.status(403).json({ error: 'FORBIDDEN' });
      return;
    }
    // Gift activates ONLY after a verified Stripe webhook confirms payment
    if (cached && cached.verifiedBy === 'webhook' && cached.status === 'paid') {
      res.json({
        paid: true,
        webhookConfirmed: true,
        stripePaymentStatus: 'paid',
        status: cached.status,
        verifiedBy: 'webhook',
        giftToken: cached.giftToken,
        orderId: cached.orderId,
        tier: cached.tier,
        bouquetId: cached.bouquetId || '',
        recipientName: cached.recipientName || '',
        discountCode: cached.discountCode || null,
        discountCents: cached.discountCents || 0,
        amountTotal: cached.amountTotal,
        currency: cached.currency,
        paidAt: cached.paidAt || new Date(cached.updatedAt).toISOString(),
      });
      return;
    }

    const cfg = readStripeConfig();
    if (!cfg.stripe) {
      res.status(503).json({ error: 'STRIPE_NOT_CONFIGURED' });
      return;
    }

    try {
      const session = await cfg.stripe.checkout.sessions.retrieve(sessionId);
      const meta = session.metadata || {};
      if (!meta.ownerId || meta.ownerId !== user.uid) {
        res.status(403).json({ error: 'FORBIDDEN' });
        return;
      }

      const stripePaid = session.payment_status === 'paid';
      const failed = session.status === 'expired';
      const isWebhookConfirmed = cached?.verifiedBy === 'webhook' && cached?.status === 'paid';

      res.json({
        paid: isWebhookConfirmed,
        webhookConfirmed: isWebhookConfirmed,
        stripePaymentStatus: stripePaid ? 'paid' : failed ? 'expired' : session.payment_status,
        status: isWebhookConfirmed ? 'paid' : failed ? 'failed' : 'pending',
        verifiedBy: isWebhookConfirmed ? 'webhook' : 'waiting_webhook',
        giftToken: meta.giftToken || '',
        orderId: meta.orderId || '',
        tier: (meta.tier as TierKey) || 'essential',
        bouquetId: meta.bouquetId || '',
        recipientName: meta.recipientName || '',
        discountCode: meta.discountCode || null,
        discountCents: Number(meta.discountCents || 0) || 0,
        amountTotal: session.amount_total ?? 0,
        currency: (session.currency || 'eur').toUpperCase(),
        paidAt: cached?.paidAt || null,
      });
    } catch (err) {
      console.error('[Stripe Retrieve Error]', err instanceof Error ? err.message : String(err));
      res.status(502).json({ error: 'STRIPE_RETRIEVE_ERROR' });
    }
  });

  // Optional Resend email delivery for sending the private gift link
  app.post('/api/email/send-gift-link', async (req, res) => {
    const user = await verifyFirebaseIdToken(req);
    if (!user) {
      res.status(401).json({ error: 'UNAUTHORIZED' });
      return;
    }

    const apiKey = (process.env.RESEND_API_KEY || '').trim();
    const fromAddr = (process.env.EMAIL_FROM || '').trim();
    if (!apiKey || !fromAddr) {
      res.status(501).json({
        error: 'EMAIL_NOT_CONFIGURED',
        message: 'Email sending is not configured yet on the server.',
      });
      return;
    }

    const to = typeof req.body?.to === 'string' ? req.body.to.trim() : '';
    const giftToken = typeof req.body?.giftToken === 'string' ? req.body.giftToken.trim() : '';
    const recipientName = typeof req.body?.recipientName === 'string' ? req.body.recipientName.trim().slice(0, 80) : '';
    const senderName = typeof req.body?.senderName === 'string' ? req.body.senderName.trim().slice(0, 80) : '';
    const locale = req.body?.locale === 'es' || req.body?.locale === 'de' ? req.body.locale : 'en';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to) || !/^[a-zA-Z0-9_-]{32,128}$/.test(giftToken)) {
      res.status(400).json({ error: 'INVALID_EMAIL_REQUEST' });
      return;
    }

    const origin = getSafeRequestOrigin(req).replace('://ais-dev-', '://ais-pre-');
    const giftUrl = `${origin}/gift/${encodeURIComponent(giftToken)}`;
    const safeRecipient = escapeHtml(recipientName || (locale === 'es' ? 'alguien especial' : locale === 'de' ? 'dich' : 'someone special'));
    const safeSender = escapeHtml(senderName || 'ETERNA');
    const safeUrl = escapeHtml(giftUrl);

    const subject =
      locale === 'es'
        ? 'Tienes un regalo floral privado en ETERNA'
        : locale === 'de'
          ? 'Du hast ein privates Blumengeschenk auf ETERNA erhalten'
          : 'You have a private floral gift on ETERNA';

    const bodyLine =
      locale === 'es'
        ? `${safeSender} ha creado un ramo digital privado especialmente para ${safeRecipient}.`
        : locale === 'de'
          ? `${safeSender} hat einen privaten digitalen Blumenstrauß für ${safeRecipient} erstellt.`
          : `${safeSender} created a private digital bouquet especially for ${safeRecipient}.`;

    const buttonLabel =
      locale === 'es' ? 'Abrir mi regalo' : locale === 'de' ? 'Geschenk öffnen' : 'Open my gift';

    const html = `
      <div style="background:#0a0608;color:#f5efe8;font-family:Georgia,serif;padding:40px 24px;text-align:center;">
        <div style="max-width:520px;margin:0 auto;border:1px solid rgba(212,175,122,0.28);padding:36px 28px;background:#120b10;">
          <p style="letter-spacing:0.3em;font-size:11px;color:#d4af7a;text-transform:uppercase;margin:0 0 20px;">ETERNA</p>
          <h1 style="font-weight:400;font-size:26px;margin:0 0 16px;color:#f5efe8;">${escapeHtml(subject)}</h1>
          <p style="font-family:sans-serif;font-size:14px;line-height:1.7;color:rgba(245,239,232,0.78);margin:0 0 28px;">${bodyLine}</p>
          <a href="${safeUrl}" style="display:inline-block;background:#d4af7a;color:#0a0608;text-decoration:none;font-family:sans-serif;font-size:12px;letter-spacing:0.18em;text-transform:uppercase;padding:14px 28px;font-weight:600;">${escapeHtml(buttonLabel)}</a>
          <p style="font-family:sans-serif;font-size:11px;color:rgba(245,239,232,0.45);margin:28px 0 0;word-break:break-all;">${safeUrl}</p>
        </div>
      </div>
    `;

    try {
      const emailResp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [to],
          subject,
          html,
        }),
      });

      if (!emailResp.ok) {
        const errText = await emailResp.text().catch(() => '');
        console.error('[Email Send Error]', emailResp.status, errText.slice(0, 300));
        res.status(502).json({ error: 'EMAIL_SEND_FAILED', message: 'Email provider rejected the request.' });
        return;
      }

      const data = (await emailResp.json()) as { id?: string };
      res.json({ sent: true, id: data.id || null });
    } catch (err) {
      console.error('[Email Send Exception]', err instanceof Error ? err.message : String(err));
      res.status(502).json({ error: 'EMAIL_SEND_FAILED' });
    }
  });

  // Optional Resend email delivery for purchase receipts (with test-mode disclaimer)
  app.post('/api/email/send-receipt', async (req, res) => {
    const user = await verifyFirebaseIdToken(req);
    if (!user) {
      res.status(401).json({ error: 'UNAUTHORIZED' });
      return;
    }

    const apiKey = (process.env.RESEND_API_KEY || '').trim();
    const fromAddr = (process.env.EMAIL_FROM || '').trim();
    if (!apiKey || !fromAddr) {
      res.status(501).json({
        error: 'EMAIL_NOT_CONFIGURED',
        message: 'Email sending is not configured yet on the server.',
      });
      return;
    }

    const to = typeof req.body?.to === 'string' ? req.body.to.trim() : '';
    const orderId = typeof req.body?.orderId === 'string' ? req.body.orderId.trim().slice(0, 80) : '';
    const bouquetName = typeof req.body?.bouquetName === 'string' ? req.body.bouquetName.trim().slice(0, 80) : '';
    const recipientName = typeof req.body?.recipientName === 'string' ? req.body.recipientName.trim().slice(0, 80) : '';
    const rawTier = typeof req.body?.tier === 'string' ? req.body.tier : 'essential';
    const tier: TierKey =
      rawTier === 'premium' || rawTier === 'ultimate' ? rawTier : 'essential';
    const amountCents = Math.max(50, Math.round(Number(req.body?.amountCents || SERVER_PRICING_EUR_CENTS[tier].amountCents)));
    const discountCode = typeof req.body?.discountCode === 'string' ? req.body.discountCode.trim().slice(0, 32) : '';
    const discountCents = Math.max(0, Math.round(Number(req.body?.discountCents || 0)));
    const status = typeof req.body?.status === 'string' ? req.body.status.trim().slice(0, 32) : 'paid';
    const giftToken = typeof req.body?.giftToken === 'string' ? req.body.giftToken.trim() : '';
    const createdAtIso = typeof req.body?.createdAtIso === 'string' ? req.body.createdAtIso : new Date().toISOString();
    const locale = req.body?.locale === 'es' || req.body?.locale === 'de' ? req.body.locale : 'en';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to) || !/^[a-zA-Z0-9_-]{6,80}$/.test(orderId)) {
      res.status(400).json({ error: 'INVALID_RECEIPT_REQUEST' });
      return;
    }

    const origin = getSafeRequestOrigin(req).replace('://ais-dev-', '://ais-pre-');
    const giftUrl = /^[a-zA-Z0-9_-]{32,128}$/.test(giftToken)
      ? `${origin}/gift/${encodeURIComponent(giftToken)}`
      : '';
    const fmtEur = (cents: number) => `${(cents / 100).toFixed(2).replace('.', ',')} €`;
    const dateStr = new Date(createdAtIso).toLocaleString(locale);
    const planLabel = SERVER_PRICING_EUR_CENTS[tier].name;

    const subject =
      locale === 'es'
        ? `Tique de compra ETERNA — ${orderId}`
        : locale === 'de'
          ? `ETERNA Kaufbeleg — ${orderId}`
          : `ETERNA Receipt — ${orderId}`;

    const statusText =
      status === 'paid'
        ? locale === 'es'
          ? 'Pagado'
          : locale === 'de'
            ? 'Bezahlt'
            : 'Paid'
        : status === 'pending_payment'
          ? locale === 'es'
            ? 'Pendiente de confirmación'
            : locale === 'de'
              ? 'Bestätigung ausstehend'
              : 'Pending confirmation'
          : status === 'failed'
            ? locale === 'es'
              ? 'Fallido / Cancelado'
              : locale === 'de'
                ? 'Fehlgeschlagen / Abgebrochen'
                : 'Failed / Cancelled'
            : status;

    const html = `
      <div style="background:#0a0608;color:#f5efe8;font-family:Georgia,serif;padding:36px 20px;">
        <div style="max-width:540px;margin:0 auto;border:1px solid rgba(212,175,122,0.32);padding:32px;background:#120b10;">
          <p style="letter-spacing:0.3em;font-size:11px;color:#d4af7a;text-transform:uppercase;margin:0 0 8px;">ETERNA</p>
          <h1 style="font-weight:400;font-size:24px;margin:0 0 20px;color:#f5efe8;">${escapeHtml(subject)}</h1>
          <table style="width:100%;border-collapse:collapse;font-family:sans-serif;font-size:13px;color:#f5efe8;">
            <tr><td style="padding:8px 0;color:#c4b3a8;border-bottom:1px solid rgba(245,239,232,0.1);">${locale === 'es' ? 'Pedido' : locale === 'de' ? 'Bestellung' : 'Order'}</td><td style="padding:8px 0;text-align:right;font-family:monospace;border-bottom:1px solid rgba(245,239,232,0.1);">${escapeHtml(orderId)}</td></tr>
            <tr><td style="padding:8px 0;color:#c4b3a8;border-bottom:1px solid rgba(245,239,232,0.1);">${locale === 'es' ? 'Fecha' : locale === 'de' ? 'Datum' : 'Date'}</td><td style="padding:8px 0;text-align:right;border-bottom:1px solid rgba(245,239,232,0.1);">${escapeHtml(dateStr)}</td></tr>
            <tr><td style="padding:8px 0;color:#c4b3a8;border-bottom:1px solid rgba(245,239,232,0.1);">${locale === 'es' ? 'Plan' : locale === 'de' ? 'Tarif' : 'Plan'}</td><td style="padding:8px 0;text-align:right;border-bottom:1px solid rgba(245,239,232,0.1);">${escapeHtml(planLabel)}</td></tr>
            <tr><td style="padding:8px 0;color:#c4b3a8;border-bottom:1px solid rgba(245,239,232,0.1);">${locale === 'es' ? 'Ramo' : locale === 'de' ? 'Strauß' : 'Bouquet'}</td><td style="padding:8px 0;text-align:right;border-bottom:1px solid rgba(245,239,232,0.1);">${escapeHtml(bouquetName)}</td></tr>
            <tr><td style="padding:8px 0;color:#c4b3a8;border-bottom:1px solid rgba(245,239,232,0.1);">${locale === 'es' ? 'Para' : locale === 'de' ? 'Für' : 'For'}</td><td style="padding:8px 0;text-align:right;border-bottom:1px solid rgba(245,239,232,0.1);">${escapeHtml(recipientName)}</td></tr>
            <tr><td style="padding:8px 0;color:#c4b3a8;border-bottom:1px solid rgba(245,239,232,0.1);">${locale === 'es' ? 'Estado' : locale === 'de' ? 'Status' : 'Status'}</td><td style="padding:8px 0;text-align:right;color:#d4af7a;border-bottom:1px solid rgba(245,239,232,0.1);">${escapeHtml(statusText)}</td></tr>
            ${discountCode && discountCents > 0 ? `<tr><td style="padding:8px 0;color:#d4af7a;">${escapeHtml(discountCode)}</td><td style="padding:8px 0;text-align:right;color:#d4af7a;">-${escapeHtml(fmtEur(discountCents))}</td></tr>` : ''}
            <tr><td style="padding:14px 0 0;font-weight:700;">Total</td><td style="padding:14px 0 0;text-align:right;font-size:20px;color:#d4af7a;">${escapeHtml(fmtEur(amountCents))}</td></tr>
          </table>
          ${giftUrl ? `<p style="font-family:sans-serif;font-size:12px;color:#c4b3a8;margin:24px 0 8px;">${locale === 'es' ? 'Enlace privado:' : locale === 'de' ? 'Privater Link:' : 'Private link:'}</p><p style="margin:0;word-break:break-all;"><a href="${escapeHtml(giftUrl)}" style="color:#d4af7a;">${escapeHtml(giftUrl)}</a></p>` : ''}
        </div>
      </div>
    `;

    try {
      const emailResp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [to],
          subject,
          html,
        }),
      });
      if (!emailResp.ok) {
        const errText = await emailResp.text().catch(() => '');
        console.error('[Receipt Email Error]', emailResp.status, errText.slice(0, 300));
        res.status(502).json({ error: 'EMAIL_SEND_FAILED' });
        return;
      }
      const data = (await emailResp.json()) as { id?: string };
      res.json({ sent: true, id: data.id || null });
    } catch (err) {
      console.error('[Receipt Email Exception]', err instanceof Error ? err.message : String(err));
      res.status(502).json({ error: 'EMAIL_SEND_FAILED' });
    }
  });

  const publicDir = path.resolve(__dirname, 'public');
  app.use(express.static(publicDir, { index: false }));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.join(distPath, 'index.html');
    const baseHtml = fs.existsSync(indexHtmlPath) ? fs.readFileSync(indexHtmlPath, 'utf-8') : '';

    app.use(express.static(distPath, { index: false }));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      if (!baseHtml) {
        res.sendFile(indexHtmlPath);
        return;
      }

      const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() || req.protocol || 'https';
      const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.get('host') || '';
      const rawOrigin = host ? `${proto}://${host}` : '';
      const publicOrigin = rawOrigin.replace('://ais-dev-', '://ais-pre-');
      const isGiftLink = req.path.startsWith('/gift/');
      const ogImageUrl = publicOrigin ? `${publicOrigin}/og-eterna.jpg` : '/og-eterna.jpg';
      const ogUrl = publicOrigin ? `${publicOrigin}${req.originalUrl.split('?')[0]}` : '';

      let html = baseHtml
        .replace(/content="\/og-eterna\.jpg"/g, `content="${ogImageUrl}"`);

      if (ogUrl) {
        html = html.replace(
          /<meta property="og:type" content="website" \/>/,
          `<meta property="og:type" content="website" />\n    <meta property="og:url" content="${ogUrl}" />`
        );
      }

      if (isGiftLink) {
        // Warm generic preview for WhatsApp/Telegram without exposing private recipient names
        html = html
          .replace(
            /<title>[\s\S]*?<\/title>/,
            '<title>ETERNA — Tienes un regalo floral privado</title>'
          )
          .replace(
            /property="og:title" content="[^"]*"/,
            'property="og:title" content="ETERNA — Tienes un regalo floral privado"'
          )
          .replace(
            /property="og:description" content="[^"]*"/,
            'property="og:description" content="Abre tu enlace privado para descubrir tu ramo digital, carta y música dedicada."'
          );
      }

      res.status(200).type('html').send(html);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ETERNA server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ETERNA server:', err);
  process.exit(1);
});
