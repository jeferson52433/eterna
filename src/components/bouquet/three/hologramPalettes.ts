import {
  BackgroundThemeId,
  BouquetId,
  ColorHarmonyId,
  RibbonStyleId,
} from '../../../types/eterna';

export interface FlowerColorPair {
  /** Luminous pale shade near the flower center */
  center: string;
  /** Rich intense shade along petal edges and curled tips */
  edge: string;
  /** Soft inner glow / stamen pollen accent */
  stamen: string;
}

export interface HologramPalette {
  /** Primary flower species palette */
  hero: FlowerColorPair;
  /** Secondary companion flowers */
  secondary: FlowerColorPair;
  /** Accent buds / delicate blossoms */
  accent: FlowerColorPair;
  /** Curved stems and base receptacle */
  stemBase: string;
  stemTip: string;
  /** Elongated arched leaves */
  leafInner: string;
  leafEdge: string;
  /** Ambient drifting sparkle motes */
  sparkleA: string;
  sparkleB: string;
  /** Matching falling petal colors during gift opening */
  petalColors: [string, string, string];
}

/**
 * Distinct signature palettes tailored to each of the six ETERNA bouquets.
 * Every flower uses a center-light to edge-intense gradient with natural golden/pearl accents.
 */
export const BOUQUET_BASE_PALETTES: Record<BouquetId, HologramPalette> = {
  'eternal-bloom': {
    hero: { center: '#FFF3E6', edge: '#C84B70', stamen: '#FFD57E' },
    secondary: { center: '#FCEAF1', edge: '#9B2242', stamen: '#F5C97B' },
    accent: { center: '#FFF4DF', edge: '#D68B4B', stamen: '#FFE099' },
    stemBase: '#183C34',
    stemTip: '#4BA88D',
    leafInner: '#1E5445',
    leafEdge: '#5AC09A',
    sparkleA: '#FFD992',
    sparkleB: '#F29AB8',
    petalColors: ['#D46A87', '#9B2242', '#E8C392'],
  },
  'pink-love': {
    hero: { center: '#FFF4F7', edge: '#DF5D90', stamen: '#FFE0A3' },
    secondary: { center: '#FDECF4', edge: '#C44B8E', stamen: '#FFD492' },
    accent: { center: '#FFF7FA', edge: '#EB8BB0', stamen: '#FFE6B8' },
    stemBase: '#1F4240',
    stemTip: '#64ACA5',
    leafInner: '#2C5C58',
    leafEdge: '#80C4BE',
    sparkleA: '#FFC4DC',
    sparkleB: '#FFE4C2',
    petalColors: ['#E88DAE', '#D45B8A', '#F6C6D8'],
  },
  'forever-red': {
    hero: { center: '#FFD2C6', edge: '#B5152F', stamen: '#FFD06A' },
    secondary: { center: '#F0BAC8', edge: '#7A0D28', stamen: '#F0BC6E' },
    accent: { center: '#FFE2D8', edge: '#CE2D46', stamen: '#FFDA88' },
    stemBase: '#112E24',
    stemTip: '#347C63',
    leafInner: '#184234',
    leafEdge: '#489878',
    sparkleA: '#FFCA82',
    sparkleB: '#EB4D68',
    petalColors: ['#B5152F', '#7E122B', '#E06070'],
  },
  'pure-elegance': {
    hero: { center: '#FFFFFF', edge: '#CBBFA8', stamen: '#FFE599' },
    secondary: { center: '#F7FAFF', edge: '#9BB1CC', stamen: '#F8E3A6' },
    accent: { center: '#FFFCF4', edge: '#D8C5A0', stamen: '#FFE9A8' },
    stemBase: '#1D3B39',
    stemTip: '#5FA69C',
    leafInner: '#295450',
    leafEdge: '#7AC0B6',
    sparkleA: '#FFF2CC',
    sparkleB: '#CFE0F5',
    petalColors: ['#F2ECE1', '#D6D9E2', '#E5D3B3'],
  },
  'sweet-dreams': {
    hero: { center: '#FFF3F4', edge: '#D986A2', stamen: '#FFE4A8' },
    secondary: { center: '#FBF6F0', edge: '#B89ACA', stamen: '#F8DDA0' },
    accent: { center: '#FFF8F2', edge: '#E2A68C', stamen: '#FFE8B6' },
    stemBase: '#1E3F3B',
    stemTip: '#64AD9F',
    leafInner: '#295751',
    leafEdge: '#7BC4B6',
    sparkleA: '#E8CFF0',
    sparkleB: '#FFDFC4',
    petalColors: ['#DF9AB4', '#C9B2DC', '#F2E5DC'],
  },
  'golden-heart': {
    hero: { center: '#FFF7DF', edge: '#D48A28', stamen: '#FFEC96' },
    secondary: { center: '#FCECD2', edge: '#B36222', stamen: '#FFD966' },
    accent: { center: '#FFF9EC', edge: '#DFAC48', stamen: '#FFF0AC' },
    stemBase: '#233828',
    stemTip: '#6E9A6A',
    leafInner: '#314D34',
    leafEdge: '#95B46C',
    sparkleA: '#FFE184',
    sparkleB: '#F7B96C',
    petalColors: ['#D4AF7A', '#C87F32', '#F3D8A4'],
  },
};

const HARMONY_OVERRIDES: Record<ColorHarmonyId, HologramPalette> = {
  signature: BOUQUET_BASE_PALETTES['eternal-bloom'],
  'velvet-crimson': BOUQUET_BASE_PALETTES['forever-red'],
  'blush-rose': BOUQUET_BASE_PALETTES['pink-love'],
  'warm-ivory': BOUQUET_BASE_PALETTES['pure-elegance'],
  'champagne-gold': BOUQUET_BASE_PALETTES['golden-heart'],
};

const DEFAULT_HARMONY_BY_BOUQUET: Record<BouquetId, ColorHarmonyId> = {
  'eternal-bloom': 'signature',
  'pink-love': 'blush-rose',
  'forever-red': 'velvet-crimson',
  'pure-elegance': 'warm-ivory',
  'sweet-dreams': 'blush-rose',
  'golden-heart': 'champagne-gold',
};

/**
 * Keeps each bouquet's unique colors when on its default harmony,
 * and smoothly adapts colors whenever the user picks a custom harmony.
 */
export function resolveHologramPalette(
  bouquetId: BouquetId,
  colorHarmony: ColorHarmonyId
): HologramPalette {
  const base = BOUQUET_BASE_PALETTES[bouquetId] ?? BOUQUET_BASE_PALETTES['eternal-bloom'];
  if (colorHarmony === DEFAULT_HARMONY_BY_BOUQUET[bouquetId]) {
    return base;
  }
  return HARMONY_OVERRIDES[colorHarmony] ?? base;
}

export const ETERNAL_BLOOM_PALETTES: Record<ColorHarmonyId, HologramPalette> = HARMONY_OVERRIDES;

export const HOLOGRAM_RIBBON_COLORS: Record<RibbonStyleId, { core: string; edge: string }> = {
  'champagne-satin': { core: '#FFF0CE', edge: '#C99646' },
  'soft-rose-silk': { core: '#FFE6EE', edge: '#CF6A8E' },
  'deep-burgundy': { core: '#F0B6C2', edge: '#96243E' },
  'ivory-organza': { core: '#FFFDF8', edge: '#BBA88E' },
};

export interface NightSkyPalette {
  bg: string;
  skyZenith: string;
  skyMid: string;
  skyHorizon: string;
  moonCore: string;
  moonHalo: string;
  mistInner: string;
  mistOuter: string;
}

/**
 * Deep celestial night-sky gradients paired with stars & luminous moonlight.
 */
export const HOLOGRAM_BACKGROUNDS: Record<BackgroundThemeId, NightSkyPalette> = {
  'obsidian-velvet': {
    bg: '#040611',
    skyZenith: '#03050F',
    skyMid: '#0A1028',
    skyHorizon: '#161732',
    moonCore: '#F6F2E8',
    moonHalo: '#9AB4E2',
    mistInner: '#212242',
    mistOuter: '#080C1C',
  },
  'burgundy-noir': {
    bg: '#06040E',
    skyZenith: '#05040F',
    skyMid: '#130D24',
    skyHorizon: '#281326',
    moonCore: '#F8EFE4',
    moonHalo: '#D4A8BC',
    mistInner: '#361428',
    mistOuter: '#0C0612',
  },
  'champagne-dusk': {
    bg: '#06060D',
    skyZenith: '#050712',
    skyMid: '#121324',
    skyHorizon: '#241B19',
    moonCore: '#FFF5DF',
    moonHalo: '#D8BC8E',
    mistInner: '#2E2116',
    mistOuter: '#0B0B14',
  },
  'rose-shadow': {
    bg: '#06040F',
    skyZenith: '#040511',
    skyMid: '#141028',
    skyHorizon: '#2A182D',
    moonCore: '#FAF2EE',
    moonHalo: '#C8A8CE',
    mistInner: '#331A2C',
    mistOuter: '#0A0714',
  },
};
