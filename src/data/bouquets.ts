import { BouquetId, BouquetTemplate } from '../types/eterna';
import eternalBloomImg from '../assets/images/bouquet_eternal_bloom_1797941062027.jpg';
import pinkLoveImg from '../assets/images/bouquet_pink_love_1797941059872.jpg';
import foreverRedImg from '../assets/images/bouquet_forever_red_1797941060364.jpg';
import pureEleganceImg from '../assets/images/bouquet_pure_elegance_1797941063543.jpg';
import sweetDreamsImg from '../assets/images/bouquet_sweet_dreams_1797941063973.jpg';
import goldenHeartImg from '../assets/images/bouquet_golden_heart_1797941063214.jpg';

/**
 * Six signature ETERNA bouquet templates backed by bundled studio photography.
 * Static ES imports guarantee Vite resolves every image reliably in production builds.
 */
export const BOUQUETS: BouquetTemplate[] = [
  {
    id: 'eternal-bloom',
    slug: 'eternal-bloom',
    imageUrl: eternalBloomImg,
    accentHex: '#D4AF7A',
    moodCategory: 'radiant',
    glbAssetSpec: {
      modelPath: null,
      defaultScale: [1, 1, 1],
      cameraPosition: [0, 1.3, 3.2],
      recommendedHdr: 'burgundy_studio_2k.hdr',
    },
    defaultColorHarmony: 'signature',
    defaultWrapping: 'obsidian-linen',
    defaultRibbon: 'champagne-satin',
    defaultBackground: 'burgundy-noir',
    defaultOpening: 'cinematic',
  },
  {
    id: 'pink-love',
    slug: 'pink-love',
    imageUrl: pinkLoveImg,
    accentHex: '#E3A5B5',
    moodCategory: 'romantic',
    glbAssetSpec: {
      modelPath: null,
      defaultScale: [1, 1, 1],
      cameraPosition: [0, 1.2, 3.1],
      recommendedHdr: 'velvet_rose_2k.hdr',
    },
    defaultColorHarmony: 'blush-rose',
    defaultWrapping: 'blush-couture',
    defaultRibbon: 'soft-rose-silk',
    defaultBackground: 'rose-shadow',
    defaultOpening: 'love-letter',
  },
  {
    id: 'forever-red',
    slug: 'forever-red',
    imageUrl: foreverRedImg,
    accentHex: '#9E2A3B',
    moodCategory: 'romantic',
    glbAssetSpec: {
      modelPath: null,
      defaultScale: [1, 1, 1],
      cameraPosition: [0, 1.25, 3.15],
      recommendedHdr: 'candlelight_noir_2k.hdr',
    },
    defaultColorHarmony: 'velvet-crimson',
    defaultWrapping: 'obsidian-linen',
    defaultRibbon: 'champagne-satin',
    defaultBackground: 'obsidian-velvet',
    defaultOpening: 'cinematic',
  },
  {
    id: 'pure-elegance',
    slug: 'pure-elegance',
    imageUrl: pureEleganceImg,
    accentHex: '#DFD4C4',
    moodCategory: 'timeless',
    glbAssetSpec: {
      modelPath: null,
      defaultScale: [1, 1, 1],
      cameraPosition: [0, 1.2, 3.0],
      recommendedHdr: 'gallery_soft_2k.hdr',
    },
    defaultColorHarmony: 'warm-ivory',
    defaultWrapping: 'warm-ivory-silk',
    defaultRibbon: 'ivory-organza',
    defaultBackground: 'obsidian-velvet',
    defaultOpening: 'magical-garden',
  },
  {
    id: 'sweet-dreams',
    slug: 'sweet-dreams',
    imageUrl: sweetDreamsImg,
    accentHex: '#D8B2BE',
    moodCategory: 'romantic',
    glbAssetSpec: {
      modelPath: null,
      defaultScale: [1, 1, 1],
      cameraPosition: [0, 1.2, 3.1],
      recommendedHdr: 'dusk_atelier_2k.hdr',
    },
    defaultColorHarmony: 'blush-rose',
    defaultWrapping: 'warm-ivory-silk',
    defaultRibbon: 'ivory-organza',
    defaultBackground: 'rose-shadow',
    defaultOpening: 'personal-surprise',
  },
  {
    id: 'golden-heart',
    slug: 'golden-heart',
    imageUrl: goldenHeartImg,
    accentHex: '#D4AF7A',
    moodCategory: 'radiant',
    glbAssetSpec: {
      modelPath: null,
      defaultScale: [1, 1, 1],
      cameraPosition: [0, 1.25, 3.15],
      recommendedHdr: 'amber_salon_2k.hdr',
    },
    defaultColorHarmony: 'champagne-gold',
    defaultWrapping: 'espresso-velvet',
    defaultRibbon: 'champagne-satin',
    defaultBackground: 'champagne-dusk',
    defaultOpening: 'cinematic',
  },
];

export function getBouquetById(id: string | null | undefined): BouquetTemplate {
  return BOUQUETS.find((b) => b.id === id) ?? BOUQUETS[0];
}

export function isValidBouquetId(id: string | null | undefined): id is BouquetId {
  return BOUQUETS.some((b) => b.id === id);
}
