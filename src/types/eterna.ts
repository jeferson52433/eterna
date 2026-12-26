export type Locale = 'en' | 'es' | 'de';

export type BouquetId =
  | 'pink-love'
  | 'forever-red'
  | 'pure-elegance'
  | 'sweet-dreams'
  | 'golden-heart'
  | 'eternal-bloom';

export type TierId = 'essential' | 'premium' | 'ultimate';

export type OpeningStyleId =
  | 'cinematic'
  | 'love-letter'
  | 'magical-garden'
  | 'personal-surprise';

export type ColorHarmonyId =
  | 'signature'
  | 'velvet-crimson'
  | 'blush-rose'
  | 'warm-ivory'
  | 'champagne-gold';

export type WrappingStyleId =
  | 'obsidian-linen'
  | 'warm-ivory-silk'
  | 'blush-couture'
  | 'espresso-velvet';

export type RibbonStyleId =
  | 'champagne-satin'
  | 'soft-rose-silk'
  | 'deep-burgundy'
  | 'ivory-organza';

export type BackgroundThemeId =
  | 'obsidian-velvet'
  | 'burgundy-noir'
  | 'champagne-dusk'
  | 'rose-shadow';

export type VisualEffectId =
  | 'falling-petals'
  | 'golden-shimmer'
  | 'candle-glow'
  | 'minimal';

export type MusicPresetId =
  | 'none'
  | 'nocturne-piano'
  | 'rose-harp'
  | 'velvet-strings'
  | 'moonlight-waltz'
  | 'amber-cello';

export type LetterFontId =
  | 'editorial-serif'
  | 'classic-literary'
  | 'minimal-sans'
  | 'handwritten-script';

export type LetterPaperId =
  | 'warm-ivory'
  | 'blush-parchment'
  | 'midnight-burgundy'
  | 'champagne-linen';

export interface MemoryEntry {
  id: string;
  date: string;
  title: string;
  note: string;
}

export interface YouTubeTrack {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  duration?: string | null;
}

export type GiftStatus = 'active' | 'pending_payment' | 'revoked' | 'expired';

export interface BouquetTemplate {
  id: BouquetId;
  slug: BouquetId;
  imageUrl: string;
  accentHex: string;
  moodCategory: 'romantic' | 'timeless' | 'radiant';
  /** Future 3D GLB/GLTF model specification for Three.js drop-in rendering */
  glbAssetSpec: {
    modelPath: string | null;
    defaultScale: [number, number, number];
    cameraPosition: [number, number, number];
    recommendedHdr: string;
  };
  defaultColorHarmony: ColorHarmonyId;
  defaultWrapping: WrappingStyleId;
  defaultRibbon: RibbonStyleId;
  defaultBackground: BackgroundThemeId;
  defaultOpening: OpeningStyleId;
}

export interface GiftCustomizationState {
  bouquetId: BouquetId;
  tier: TierId;
  openingStyle: OpeningStyleId;
  colorHarmony: ColorHarmonyId;
  wrappingStyle: WrappingStyleId;
  ribbonStyle: RibbonStyleId;
  backgroundTheme: BackgroundThemeId;
  visualEffect: VisualEffectId;
  musicPreset: MusicPresetId;
  youtubeTrack: YouTubeTrack | null;
  musicWaitForPlay: boolean;
  songDedication: string;
  recipientName: string;
  senderName: string;
  dedication: string;
  letterTitle: string;
  letterDate: string;
  letter: string;
  letterSignature: string;
  letterFont: LetterFontId;
  letterPaper: LetterPaperId;
  closingMessage: string;
  memories: MemoryEntry[];
  scheduledFor: string; // ISO date-time local string or empty
  scheduledTimezone: string; // Recipient IANA timezone (e.g. Europe/Berlin)
  expiresInDays: number | null; // null = permanent (or tier default)
  // Session-only validated preview attachments (not stored inside Firestore docs)
  previewPhotos: ValidatedMediaItem[];
  previewVoiceNote: ValidatedMediaItem | null;
  previewCustomMusic: ValidatedMediaItem | null;
  previewVideo: ValidatedMediaItem | null;
}

export interface ValidatedMediaItem {
  id: string;
  kind: 'photo' | 'audio' | 'video';
  name: string;
  sizeBytes: number;
  mimeType: string;
  objectUrl: string;
  storageStatus: 'session-only' | 'uploaded';
}

export interface GiftRecord {
  token: string;
  ownerId: string;
  orderId: string;
  bouquetId: BouquetId;
  tier: TierId;
  openingStyle: OpeningStyleId;
  status: GiftStatus;
  recipientName: string;
  senderName: string;
  colorHarmony: ColorHarmonyId;
  wrappingStyle: WrappingStyleId;
  ribbonStyle: RibbonStyleId;
  backgroundTheme: BackgroundThemeId;
  visualEffect: VisualEffectId;
  musicPreset: MusicPresetId;
  scheduledFor?: { toDate: () => Date } | null;
  expiresAt?: { toDate: () => Date } | null;
  hasLetter: boolean;
  hasVoiceNote: boolean;
  hasVideo: boolean;
  photoCount: number;
  locale: Locale;
  createdAt?: { toDate: () => Date } | null;
  updatedAt?: { toDate: () => Date } | null;
}

export type CustomFlowerKind = 'lily' | 'rose' | 'orchid';

export interface CustomFlowerSpec {
  id: string;
  kind: CustomFlowerKind;
  hue: number;
  sat: number;
  lightBase: number;
  size: number;
  petals: number;
  cx: number;
  cy: number;
  cz: number;
  tilt: number;
  turn: number;
}

export interface CustomBouquetDesign {
  version: 1;
  flowers: CustomFlowerSpec[];
  stemHue: number;
  leafHue: number;
  leafCount: number;
  glowHex: string;
  petalColor: string;
  moonColor: string;
  showMoon: boolean;
  showStars: boolean;
  showPetals: boolean;
}

export interface GiftPayload {
  ownerId: string;
  dedication: string;
  letter: string;
  letterTitle?: string | null;
  letterDate?: string | null;
  letterSignature?: string | null;
  letterFont?: LetterFontId | null;
  letterPaper?: LetterPaperId | null;
  songDedication?: string | null;
  musicWaitForPlay?: boolean | null;
  closingMessage?: string | null;
  memories?: MemoryEntry[] | null;
  customBouquet?: CustomBouquetDesign | null;
  youtubeVideoId?: string | null;
  youtubeTitle?: string | null;
  youtubeChannel?: string | null;
  youtubeThumbnail?: string | null;
  youtubeDuration?: string | null;
  musicPreset: MusicPresetId;
  animationStyle: VisualEffectId;
  mediaNotice?: string | null;
  updatedAt?: { toDate: () => Date } | null;
}

export interface OrderRecord {
  orderId: string;
  ownerId: string;
  giftToken: string;
  bouquetId: BouquetId;
  tier: TierId;
  amountCents: number;
  currency: 'EUR';
  paymentMode: 'stripe' | 'demo' | 'stripe_test';
  status: 'demo_completed' | 'pending_payment' | 'paid' | 'failed';
  discountCode?: string | null;
  discountCents?: number | null;
  stripeSessionId?: string | null;
  recipientName: string;
  createdAt?: { toDate: () => Date } | null;
}

export interface ThankYouNote {
  id: string;
  senderName: string;
  message: string;
  createdAt?: { toDate: () => Date } | null;
}
