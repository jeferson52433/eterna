import { TierId } from '../types/eterna';

/**
 * Centralized, easily configurable pricing table for ETERNA.
 * Placeholder development prices — not yet commercially validated.
 * Change amounts here to propagate across Catalog, Product Pages,
 * Customizer, Checkout, and Order creation.
 */
export interface TierConfig {
  id: TierId;
  amountCents: number;
  currency: 'EUR';
  maxPhotos: number;
  allowLetter: boolean;
  allowMusic: boolean;
  allowVoiceNote: boolean;
  allowVideo: boolean;
  allowAllOpenings: boolean;
  allowScheduling: boolean;
  defaultValidityDays: number | null; // null = permanent
}

export const PRICING_CONFIG: Record<TierId, TierConfig> = {
  essential: {
    id: 'essential',
    amountCents: 399,
    currency: 'EUR',
    maxPhotos: 0,
    allowLetter: false,
    allowMusic: false,
    allowVoiceNote: false,
    allowVideo: false,
    allowAllOpenings: false,
    allowScheduling: false,
    defaultValidityDays: 90,
  },
  premium: {
    id: 'premium',
    amountCents: 799,
    currency: 'EUR',
    maxPhotos: 4,
    allowLetter: true,
    allowMusic: true,
    allowVoiceNote: true,
    allowVideo: false,
    allowAllOpenings: true,
    allowScheduling: true,
    defaultValidityDays: 365,
  },
  ultimate: {
    id: 'ultimate',
    amountCents: 1299,
    currency: 'EUR',
    maxPhotos: 10,
    allowLetter: true,
    allowMusic: true,
    allowVoiceNote: true,
    allowVideo: true,
    allowAllOpenings: true,
    allowScheduling: true,
    defaultValidityDays: null,
  },
};

export const TIER_ORDER: TierId[] = ['essential', 'premium', 'ultimate'];

export function formatPrice(amountCents: number, currency: 'EUR' = 'EUR', locale = 'en'): string {
  const intlLocale = locale === 'de' ? 'de-DE' : locale === 'es' ? 'es-ES' : 'en-IE';
  return new Intl.NumberFormat(intlLocale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amountCents / 100);
}
