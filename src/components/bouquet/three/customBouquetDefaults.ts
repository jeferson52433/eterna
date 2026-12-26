import {
  BouquetId,
  ColorHarmonyId,
  CustomBouquetDesign,
  CustomFlowerKind,
  CustomFlowerSpec,
} from '../../../types/eterna';

export const MAX_CUSTOM_FLOWERS = 8;

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export interface ColorSwatch {
  id: string;
  hex: string;
  hue: number;
  sat: number;
  lightBase: number;
  glowHex: string;
}

export const FLOWER_COLOR_SWATCHES: ColorSwatch[] = [
  { id: 'magenta', hex: '#f07cb2', hue: 335, sat: 85, lightBase: 0, glowHex: '#962864' },
  { id: 'rose', hex: '#f49ec2', hue: 326, sat: 82, lightBase: 6, glowHex: '#b94480' },
  { id: 'crimson', hex: '#df4a66', hue: 350, sat: 88, lightBase: -6, glowHex: '#aa1630' },
  { id: 'lavender', hex: '#c89cf2', hue: 280, sat: 72, lightBase: 8, glowHex: '#7d4ca8' },
  { id: 'blue', hex: '#8cb8f5', hue: 215, sat: 80, lightBase: 6, glowHex: '#2f5ba6' },
  { id: 'ivory', hex: '#f3ead8', hue: 40, sat: 26, lightBase: 14, glowHex: '#b8aa8c' },
  { id: 'gold', hex: '#f2cf7e', hue: 42, sat: 88, lightBase: 4, glowHex: '#bc8834' },
  { id: 'coral', hex: '#f29072', hue: 16, sat: 84, lightBase: 2, glowHex: '#a8442a' },
];

export const AMBIENT_GLOW_SWATCHES = [
  { hex: '#962864', petal: '#f08ab4' },
  { hex: '#aa1630', petal: '#df4a66' },
  { hex: '#7d4ca8', petal: '#d2a8f5' },
  { hex: '#2f5ba6', petal: '#8cb8f5' },
  { hex: '#bc8834', petal: '#f2cf7e' },
  { hex: '#8a8274', petal: '#f0eadf' },
];

function clampInt(n: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function clampFloat(n: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n * 100) / 100));
}

function safeHex(val: string | undefined, fallback: string): string {
  if (val && HEX_COLOR_RE.test(val)) return val.toLowerCase();
  return fallback;
}

export function hexToRgbCsv(hex: string, fallback = '150,40,100'): string {
  if (!HEX_COLOR_RE.test(hex)) return fallback;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

export function sanitizeFlowerSpec(f: CustomFlowerSpec, index: number): CustomFlowerSpec {
  const validKind: CustomFlowerKind =
    f.kind === 'rose' || f.kind === 'orchid' || f.kind === 'lily' ? f.kind : 'lily';
  const safeId = (f.id || `f${index + 1}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || `f${index + 1}`;
  return {
    id: safeId,
    kind: validKind,
    hue: clampInt(f.hue, 0, 360, 335),
    sat: clampInt(f.sat, 0, 100, 82),
    lightBase: clampInt(f.lightBase, -20, 25, 0),
    size: clampInt(f.size, 55, 150, 110),
    petals: clampInt(f.petals, 5, 12, validKind === 'orchid' ? 5 : validKind === 'rose' ? 8 : 6),
    cx: clampInt(f.cx, -160, 160, 0),
    cy: clampInt(f.cy, -130, 90, -20),
    cz: clampInt(f.cz, -100, 120, 0),
    tilt: clampFloat(f.tilt, -0.2, 1.0, 0.32),
    turn: clampFloat(f.turn, -1.6, 1.6, 0),
  };
}

export function sanitizeCustomBouquet(design: CustomBouquetDesign): CustomBouquetDesign {
  const flowers = (design.flowers || [])
    .slice(0, MAX_CUSTOM_FLOWERS)
    .map((f, idx) => sanitizeFlowerSpec(f, idx));
  return {
    version: 1,
    flowers,
    stemHue: clampInt(design.stemHue, 60, 180, 120),
    leafHue: clampInt(design.leafHue, 60, 180, 110),
    leafCount: clampInt(design.leafCount, 0, 10, 6),
    glowHex: safeHex(design.glowHex, '#962864'),
    petalColor: safeHex(design.petalColor, '#f08ab4'),
    moonColor: safeHex(design.moonColor, '#f7ead2'),
    showMoon: Boolean(design.showMoon),
    showStars: Boolean(design.showStars),
    showPetals: Boolean(design.showPetals),
  };
}

export function createEmptyCustomBouquet(): CustomBouquetDesign {
  return {
    version: 1,
    flowers: [],
    stemHue: 120,
    leafHue: 112,
    leafCount: 6,
    glowHex: '#962864',
    petalColor: '#f08ab4',
    moonColor: '#f7ead2',
    showMoon: true,
    showStars: true,
    showPetals: true,
  };
}

const SLOT_COORDS: Array<{ cx: number; cy: number; cz: number; size: number; tilt: number; turn: number }> = [
  { cx: 0, cy: -72, cz: 18, size: 128, tilt: 0.34, turn: 0 },
  { cx: -112, cy: 4, cz: -14, size: 106, tilt: 0.26, turn: -0.78 },
  { cx: 112, cy: -6, cz: -20, size: 106, tilt: 0.3, turn: 0.78 },
  { cx: 10, cy: 36, cz: 92, size: 88, tilt: 0.54, turn: 0.2 },
  { cx: -64, cy: -52, cz: 46, size: 92, tilt: 0.38, turn: -0.35 },
  { cx: 68, cy: -48, cz: 42, size: 92, tilt: 0.38, turn: 0.35 },
  { cx: -72, cy: 32, cz: -46, size: 86, tilt: 0.22, turn: -1.05 },
  { cx: 74, cy: 26, cz: -48, size: 86, tilt: 0.22, turn: 1.05 },
];

export function createNewFlowerForSlot(
  kind: CustomFlowerKind,
  slotIndex: number,
  swatch?: ColorSwatch
): CustomFlowerSpec {
  const pos = SLOT_COORDS[slotIndex % SLOT_COORDS.length];
  const color = swatch ?? FLOWER_COLOR_SWATCHES[slotIndex % FLOWER_COLOR_SWATCHES.length];
  return sanitizeFlowerSpec(
    {
      id: `f${Date.now().toString(36)}${slotIndex}`,
      kind,
      hue: color.hue,
      sat: color.sat,
      lightBase: color.lightBase,
      size: pos.size,
      petals: kind === 'orchid' ? 5 : kind === 'rose' ? 8 : 6,
      cx: pos.cx,
      cy: pos.cy,
      cz: pos.cz,
      tilt: pos.tilt,
      turn: pos.turn,
    },
    slotIndex
  );
}

export function createStarterFromBouquet(
  bouquetId: BouquetId,
  colorHarmony: ColorHarmonyId = 'signature'
): CustomBouquetDesign {
  const presets: Record<BouquetId, CustomBouquetDesign> = {
    'eternal-bloom': {
      version: 1,
      stemHue: 112,
      leafHue: 102,
      leafCount: 6,
      glowHex: '#962864',
      petalColor: '#f08ab4',
      moonColor: '#f7ead2',
      showMoon: true,
      showStars: true,
      showPetals: true,
      flowers: [
        { id: 'f1', cx: 0, cy: -72, cz: 20, size: 132, hue: 335, sat: 85, lightBase: 0, tilt: 0.35, turn: 0, petals: 6, kind: 'lily' },
        { id: 'f2', cx: -115, cy: 5, cz: -15, size: 106, hue: 320, sat: 85, lightBase: 0, tilt: 0.25, turn: -0.8, petals: 6, kind: 'lily' },
        { id: 'f3', cx: 112, cy: -5, cz: -25, size: 106, hue: 348, sat: 85, lightBase: 0, tilt: 0.3, turn: 0.8, petals: 6, kind: 'lily' },
        { id: 'f4', cx: 10, cy: 36, cz: 96, size: 86, hue: 42, sat: 86, lightBase: 4, tilt: 0.55, turn: 0.2, petals: 6, kind: 'lily' },
      ],
    },
    'pink-love': {
      version: 1,
      stemHue: 145,
      leafHue: 138,
      leafCount: 7,
      glowHex: '#b94480',
      petalColor: '#f49ec2',
      moonColor: '#faf0f4',
      showMoon: true,
      showStars: true,
      showPetals: true,
      flowers: [
        { id: 'f1', cx: 0, cy: -68, cz: 15, size: 128, hue: 338, sat: 84, lightBase: 6, tilt: 0.32, turn: 0.1, petals: 8, kind: 'rose' },
        { id: 'f2', cx: -112, cy: 6, cz: -12, size: 108, hue: 326, sat: 82, lightBase: 5, tilt: 0.28, turn: -0.75, petals: 8, kind: 'rose' },
        { id: 'f3', cx: 110, cy: -4, cz: -18, size: 106, hue: 346, sat: 80, lightBase: 6, tilt: 0.28, turn: 0.72, petals: 8, kind: 'rose' },
        { id: 'f4', cx: 6, cy: 40, cz: 92, size: 92, hue: 318, sat: 78, lightBase: 8, tilt: 0.52, turn: 0.25, petals: 6, kind: 'lily' },
      ],
    },
    'forever-red': {
      version: 1,
      stemHue: 126,
      leafHue: 118,
      leafCount: 6,
      glowHex: '#aa1630',
      petalColor: '#df4a66',
      moonColor: '#f8e6e2',
      showMoon: true,
      showStars: true,
      showPetals: true,
      flowers: [
        { id: 'f1', cx: 0, cy: -74, cz: 16, size: 134, hue: 350, sat: 88, lightBase: -6, tilt: 0.34, turn: 0.05, petals: 10, kind: 'rose' },
        { id: 'f2', cx: -112, cy: 4, cz: -16, size: 108, hue: 342, sat: 88, lightBase: -7, tilt: 0.26, turn: -0.78, petals: 8, kind: 'rose' },
        { id: 'f3', cx: 112, cy: -6, cz: -20, size: 108, hue: 356, sat: 86, lightBase: -5, tilt: 0.3, turn: 0.76, petals: 8, kind: 'rose' },
        { id: 'f4', cx: 12, cy: 38, cz: 94, size: 92, hue: 346, sat: 88, lightBase: -4, tilt: 0.54, turn: 0.18, petals: 8, kind: 'rose' },
      ],
    },
    'pure-elegance': {
      version: 1,
      stemHue: 158,
      leafHue: 150,
      leafCount: 6,
      glowHex: '#b4beda',
      petalColor: '#f0eadf',
      moonColor: '#fdfbf4',
      showMoon: true,
      showStars: true,
      showPetals: true,
      flowers: [
        { id: 'f1', cx: 0, cy: -78, cz: 14, size: 132, hue: 40, sat: 28, lightBase: 14, tilt: 0.28, turn: 0, petals: 5, kind: 'orchid' },
        { id: 'f2', cx: -110, cy: 4, cz: -14, size: 108, hue: 212, sat: 26, lightBase: 14, tilt: 0.28, turn: -0.72, petals: 6, kind: 'lily' },
        { id: 'f3', cx: 110, cy: -6, cz: -20, size: 108, hue: 38, sat: 24, lightBase: 15, tilt: 0.28, turn: 0.72, petals: 6, kind: 'lily' },
        { id: 'f4', cx: 6, cy: 36, cz: 92, size: 90, hue: 44, sat: 32, lightBase: 12, tilt: 0.5, turn: 0.16, petals: 5, kind: 'orchid' },
      ],
    },
    'sweet-dreams': {
      version: 1,
      stemHue: 152,
      leafHue: 142,
      leafCount: 7,
      glowHex: '#a266af',
      petalColor: '#e5b2d4',
      moonColor: '#f7f1fa',
      showMoon: true,
      showStars: true,
      showPetals: true,
      flowers: [
        { id: 'f1', cx: 0, cy: -70, cz: 18, size: 126, hue: 328, sat: 72, lightBase: 10, tilt: 0.34, turn: 0.08, petals: 6, kind: 'lily' },
        { id: 'f2', cx: -112, cy: 6, cz: -14, size: 106, hue: 284, sat: 64, lightBase: 11, tilt: 0.28, turn: -0.76, petals: 8, kind: 'rose' },
        { id: 'f3', cx: 110, cy: -6, cz: -18, size: 106, hue: 38, sat: 68, lightBase: 12, tilt: 0.3, turn: 0.74, petals: 6, kind: 'lily' },
        { id: 'f4', cx: 10, cy: 36, cz: 94, size: 88, hue: 342, sat: 72, lightBase: 10, tilt: 0.54, turn: 0.2, petals: 8, kind: 'rose' },
      ],
    },
    'golden-heart': {
      version: 1,
      stemHue: 98,
      leafHue: 92,
      leafCount: 6,
      glowHex: '#bc8834',
      petalColor: '#f2cf7e',
      moonColor: '#fff2d0',
      showMoon: true,
      showStars: true,
      showPetals: true,
      flowers: [
        { id: 'f1', cx: 0, cy: -72, cz: 18, size: 132, hue: 42, sat: 88, lightBase: 4, tilt: 0.34, turn: 0, petals: 8, kind: 'rose' },
        { id: 'f2', cx: -114, cy: 4, cz: -15, size: 106, hue: 32, sat: 86, lightBase: 2, tilt: 0.26, turn: -0.78, petals: 6, kind: 'lily' },
        { id: 'f3', cx: 112, cy: -6, cz: -22, size: 106, hue: 48, sat: 86, lightBase: 4, tilt: 0.3, turn: 0.78, petals: 6, kind: 'lily' },
        { id: 'f4', cx: 10, cy: 36, cz: 94, size: 88, hue: 26, sat: 84, lightBase: 4, tilt: 0.54, turn: 0.2, petals: 8, kind: 'rose' },
      ],
    },
  };

  const base = presets[bouquetId] ?? presets['eternal-bloom'];
  const targetHueMap: Record<ColorHarmonyId, { hue: number; sat: number; light: number; glow: string; petal: string } | null> = {
    signature: null,
    'velvet-crimson': { hue: 348, sat: 88, light: -4, glow: '#a51834', petal: '#e0536d' },
    'blush-rose': { hue: 332, sat: 78, light: 6, glow: '#b94e84', petal: '#f29bc0' },
    'warm-ivory': { hue: 40, sat: 24, light: 14, glow: '#c0af8e', petal: '#efe4d0' },
    'champagne-gold': { hue: 42, sat: 82, light: 4, glow: '#ba8834', petal: '#ecd088' },
  };
  const harmony = targetHueMap[colorHarmony];
  if (!harmony) return sanitizeCustomBouquet(base);
  return sanitizeCustomBouquet({
    ...base,
    glowHex: harmony.glow,
    petalColor: harmony.petal,
    flowers: base.flowers.map((f, idx) => ({
      ...f,
      hue: (harmony.hue + Math.round((idx - 1.5) * 6) + 360) % 360,
      sat: harmony.sat,
      lightBase: harmony.light,
    })),
  });
}
