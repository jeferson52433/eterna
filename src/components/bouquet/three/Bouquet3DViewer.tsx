import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { useLocale } from '../../../context/LocaleContext';
import { getBouquetById } from '../../../data/bouquets';
import {
  BackgroundThemeId,
  BouquetId,
  ColorHarmonyId,
  CustomBouquetDesign,
  RibbonStyleId,
  VisualEffectId,
  WrappingStyleId,
} from '../../../types/eterna';
import { hexToRgbCsv } from './customBouquetDefaults';

interface Bouquet3DViewerProps {
  bouquetId: BouquetId;
  colorHarmony: ColorHarmonyId;
  wrappingStyle: WrappingStyleId;
  ribbonStyle: RibbonStyleId;
  backgroundTheme: BackgroundThemeId;
  visualEffect: VisualEffectId;
  /** Optional owner-designed custom bouquet built from scratch after payment */
  customBouquet?: CustomBouquetDesign | null;
  /** Disables automatic bloom reset when live-editing sliders in the Studio */
  studioMode?: boolean;
  /** Shown softly on canvas when a custom bouquet starts empty */
  emptyHint?: string;
  bloomProgress?: number;
  /** Dramatic bloom scale-up when emerging full-screen during gift opening */
  heroReveal?: boolean;
  /** Hides header/dock chrome for catalog card previews & opening sequence */
  minimalChrome?: boolean;
  className?: string;
  onSwitchToPhoto?: () => void;
  showPhotoToggle?: boolean;
  caption?: string;
  hintLabel?: string;
}

type CameraPreset = 'front' | 'side' | 'top' | 'detail';

interface Particle {
  cx: number;
  cy: number;
  cz: number;
  tx: number;
  ty: number;
  tz: number;
  col: string;
  sz: number;
  delay: number;
  ph: number;
}

interface FlowerSpec {
  cx: number;
  cy: number;
  cz: number;
  size: number;
  hue: number;
  sat: number;
  lightBase: number;
  tilt: number;
  turn: number;
  petals: number;
  kind: 'lily' | 'rose' | 'orchid';
}

interface BouquetHologramSpec {
  glowRgba: string;
  petalColor: string;
  stemHue: number;
  leafHue: number;
  moonColor: string;
  flowers: FlowerSpec[];
  leafCount: number;
  showMoon?: boolean;
  showStars?: boolean;
  showPetals?: boolean;
}

function specFromCustomBouquet(design: CustomBouquetDesign): BouquetHologramSpec {
  return {
    glowRgba: hexToRgbCsv(design.glowHex, '150,40,100'),
    petalColor: design.petalColor || '#f08ab4',
    stemHue: design.stemHue,
    leafHue: design.leafHue,
    moonColor: design.moonColor || '#f7ead2',
    leafCount: design.leafCount,
    showMoon: design.showMoon,
    showStars: design.showStars,
    showPetals: design.showPetals,
    flowers: design.flowers.map((f) => ({
      cx: f.cx,
      cy: f.cy,
      cz: f.cz,
      size: f.size,
      hue: f.hue,
      sat: f.sat,
      lightBase: f.lightBase,
      tilt: f.tilt,
      turn: f.turn,
      petals: f.petals,
      kind: f.kind,
    })),
  };
}

const PRESET_VIEWS: Record<CameraPreset, { ry: number; rx: number; zoom: number }> = {
  front: { ry: 0, rx: -0.22, zoom: 1.0 },
  side: { ry: 1.25, rx: -0.18, zoom: 1.02 },
  top: { ry: 0.25, rx: -0.78, zoom: 1.06 },
  detail: { ry: 0.14, rx: -0.32, zoom: 1.48 },
};

const BG_TINTS: Record<BackgroundThemeId, { base: string; scrim: string; glowAlpha: number }> = {
  'obsidian-velvet': { base: '#0a0713', scrim: 'rgba(10,7,19,0.78)', glowAlpha: 0.24 },
  'burgundy-noir': { base: '#120610', scrim: 'rgba(18,6,16,0.76)', glowAlpha: 0.28 },
  'champagne-dusk': { base: '#100b0a', scrim: 'rgba(16,11,10,0.78)', glowAlpha: 0.22 },
  'rose-shadow': { base: '#110814', scrim: 'rgba(17,8,20,0.75)', glowAlpha: 0.28 },
};

const HARMONY_SHIFTS: Record<
  ColorHarmonyId,
  { hueOffset?: number; satOverride?: number; lightBoost?: number; petalColor?: string; glow?: string }
> = {
  signature: {},
  'velvet-crimson': {
    hueOffset: 0,
    satOverride: 88,
    lightBoost: -4,
    petalColor: '#e0536d',
    glow: '165,24,52',
  },
  'blush-rose': {
    hueOffset: 0,
    satOverride: 78,
    lightBoost: 6,
    petalColor: '#f29bc0',
    glow: '185,78,132',
  },
  'warm-ivory': {
    hueOffset: 0,
    satOverride: 24,
    lightBoost: 14,
    petalColor: '#efe4d0',
    glow: '192,175,142',
  },
  'champagne-gold': {
    hueOffset: 0,
    satOverride: 82,
    lightBoost: 4,
    petalColor: '#ecd088',
    glow: '186,136,52',
  },
};

const DEFAULT_HARMONY_MAP: Record<BouquetId, ColorHarmonyId> = {
  'eternal-bloom': 'signature',
  'pink-love': 'blush-rose',
  'forever-red': 'velvet-crimson',
  'pure-elegance': 'warm-ivory',
  'sweet-dreams': 'blush-rose',
  'golden-heart': 'champagne-gold',
};

/**
 * Tailored flower silhouettes, counts, hues & saturations for every ETERNA bouquet,
 * built directly from the user's attached luminous particle-flower algorithm.
 */
function getBouquetSpec(bouquetId: BouquetId, colorHarmony: ColorHarmonyId): BouquetHologramSpec {
  const baseSpecs: Record<BouquetId, BouquetHologramSpec> = {
    // Matches the attached HTML reference faithfully: 4 luminous 6-petal blooms + golden accent
    'eternal-bloom': {
      glowRgba: '150,40,100',
      petalColor: '#f08ab4',
      stemHue: 112,
      leafHue: 102,
      moonColor: '#f7ead2',
      leafCount: 6,
      flowers: [
        { cx: 0, cy: -72, cz: 20, size: 132, hue: 335, sat: 85, lightBase: 0, tilt: 0.35, turn: 0, petals: 6, kind: 'lily' },
        { cx: -115, cy: 5, cz: -15, size: 106, hue: 320, sat: 85, lightBase: 0, tilt: 0.25, turn: -0.8, petals: 6, kind: 'lily' },
        { cx: 112, cy: -5, cz: -25, size: 106, hue: 348, sat: 85, lightBase: 0, tilt: 0.3, turn: 0.8, petals: 6, kind: 'lily' },
        { cx: 10, cy: 36, cz: 96, size: 86, hue: 42, sat: 86, lightBase: 4, tilt: 0.55, turn: 0.2, petals: 6, kind: 'lily' },
      ],
    },
    'pink-love': {
      glowRgba: '185,68,128',
      petalColor: '#f49ec2',
      stemHue: 145,
      leafHue: 138,
      moonColor: '#faf0f4',
      leafCount: 7,
      flowers: [
        { cx: 0, cy: -68, cz: 15, size: 128, hue: 338, sat: 84, lightBase: 6, tilt: 0.32, turn: 0.1, petals: 8, kind: 'rose' },
        { cx: -112, cy: 6, cz: -12, size: 108, hue: 326, sat: 82, lightBase: 5, tilt: 0.28, turn: -0.75, petals: 8, kind: 'rose' },
        { cx: 110, cy: -4, cz: -18, size: 106, hue: 346, sat: 80, lightBase: 6, tilt: 0.28, turn: 0.72, petals: 8, kind: 'rose' },
        { cx: 6, cy: 40, cz: 92, size: 92, hue: 318, sat: 78, lightBase: 8, tilt: 0.52, turn: 0.25, petals: 6, kind: 'lily' },
      ],
    },
    'forever-red': {
      glowRgba: '170,22,48',
      petalColor: '#df4a66',
      stemHue: 126,
      leafHue: 118,
      moonColor: '#f8e6e2',
      leafCount: 6,
      flowers: [
        { cx: 0, cy: -74, cz: 16, size: 134, hue: 350, sat: 88, lightBase: -6, tilt: 0.34, turn: 0.05, petals: 10, kind: 'rose' },
        { cx: -112, cy: 4, cz: -16, size: 108, hue: 342, sat: 88, lightBase: -7, tilt: 0.26, turn: -0.78, petals: 8, kind: 'rose' },
        { cx: 112, cy: -6, cz: -20, size: 108, hue: 356, sat: 86, lightBase: -5, tilt: 0.3, turn: 0.76, petals: 8, kind: 'rose' },
        { cx: 12, cy: 38, cz: 94, size: 92, hue: 346, sat: 88, lightBase: -4, tilt: 0.54, turn: 0.18, petals: 8, kind: 'rose' },
      ],
    },
    'pure-elegance': {
      glowRgba: '180,190,218',
      petalColor: '#f0eadf',
      stemHue: 158,
      leafHue: 150,
      moonColor: '#fdfbf4',
      leafCount: 6,
      flowers: [
        { cx: 0, cy: -78, cz: 14, size: 132, hue: 40, sat: 28, lightBase: 14, tilt: 0.28, turn: 0.0, petals: 5, kind: 'orchid' },
        { cx: -110, cy: 4, cz: -14, size: 108, hue: 212, sat: 26, lightBase: 14, tilt: 0.28, turn: -0.72, petals: 6, kind: 'lily' },
        { cx: 110, cy: -6, cz: -20, size: 108, hue: 38, sat: 24, lightBase: 15, tilt: 0.28, turn: 0.72, petals: 6, kind: 'lily' },
        { cx: 6, cy: 36, cz: 92, size: 90, hue: 44, sat: 32, lightBase: 12, tilt: 0.5, turn: 0.16, petals: 5, kind: 'orchid' },
      ],
    },
    'sweet-dreams': {
      glowRgba: '162,102,175',
      petalColor: '#e5b2d4',
      stemHue: 152,
      leafHue: 142,
      moonColor: '#f7f1fa',
      leafCount: 7,
      flowers: [
        { cx: 0, cy: -70, cz: 18, size: 126, hue: 328, sat: 72, lightBase: 10, tilt: 0.34, turn: 0.08, petals: 6, kind: 'lily' },
        { cx: -112, cy: 6, cz: -14, size: 106, hue: 284, sat: 64, lightBase: 11, tilt: 0.28, turn: -0.76, petals: 8, kind: 'rose' },
        { cx: 110, cy: -6, cz: -18, size: 106, hue: 38, sat: 68, lightBase: 12, tilt: 0.3, turn: 0.74, petals: 6, kind: 'lily' },
        { cx: 10, cy: 36, cz: 94, size: 88, hue: 342, sat: 72, lightBase: 10, tilt: 0.54, turn: 0.2, petals: 8, kind: 'rose' },
      ],
    },
    'golden-heart': {
      glowRgba: '188,136,52',
      petalColor: '#f2cf7e',
      stemHue: 98,
      leafHue: 92,
      moonColor: '#fff2d0',
      leafCount: 6,
      flowers: [
        { cx: 0, cy: -72, cz: 18, size: 132, hue: 42, sat: 88, lightBase: 4, tilt: 0.34, turn: 0, petals: 8, kind: 'rose' },
        { cx: -114, cy: 4, cz: -15, size: 106, hue: 32, sat: 86, lightBase: 2, tilt: 0.26, turn: -0.78, petals: 6, kind: 'lily' },
        { cx: 112, cy: -6, cz: -22, size: 106, hue: 48, sat: 86, lightBase: 4, tilt: 0.3, turn: 0.78, petals: 6, kind: 'lily' },
        { cx: 10, cy: 36, cz: 94, size: 88, hue: 26, sat: 84, lightBase: 4, tilt: 0.54, turn: 0.2, petals: 8, kind: 'rose' },
      ],
    },
  };

  const spec = baseSpecs[bouquetId] ?? baseSpecs['eternal-bloom'];
  if (colorHarmony === DEFAULT_HARMONY_MAP[bouquetId]) {
    return spec;
  }

  const shift = HARMONY_SHIFTS[colorHarmony];
  const targetHueMap: Record<ColorHarmonyId, number | null> = {
    signature: null,
    'velvet-crimson': 348,
    'blush-rose': 332,
    'warm-ivory': 40,
    'champagne-gold': 42,
  };
  const targetHue = targetHueMap[colorHarmony];

  return {
    ...spec,
    glowRgba: shift.glow ?? spec.glowRgba,
    petalColor: shift.petalColor ?? spec.petalColor,
    flowers: spec.flowers.map((f, idx) => ({
      ...f,
      hue: targetHue !== null ? targetHue + (idx - 1.5) * 6 : f.hue,
      sat: shift.satOverride ?? f.sat,
      lightBase: shift.lightBoost !== undefined ? shift.lightBoost : f.lightBase,
    })),
  };
}

// Deterministic PRNG so silhouettes feel crisp and composed on every render
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildParticles(
  spec: BouquetHologramSpec,
  compact: boolean,
  seed: number
): Particle[] {
  const R = createRng(seed);
  const P: Particle[] = [];
  const N = compact
    ? spec.flowers.length > 5
      ? 680
      : 920
    : spec.flowers.length > 5
      ? 1280
      : 1850;

  for (const f of spec.flowers) {
    const { cx, cy, cz, size: s, hue, sat, lightBase, tilt, turn, petals, kind } = f;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    const cu = Math.cos(turn);
    const su = Math.sin(turn);

    const add = (x: number, y: number, z: number, col: string, sz: number, delay: number) => {
      const y1 = y * ct - z * st;
      const z1 = y * st + z * ct;
      P.push({
        cx,
        cy,
        cz,
        tx: cx + x * cu + z1 * su,
        ty: cy + y1,
        tz: cz - x * su + z1 * cu,
        col,
        sz,
        delay,
        ph: R() * 6.283,
      });
    };

    const ptsPerPetal = Math.round((N / (kind === 'rose' ? petals * 0.62 : 2.6)) * (kind === 'orchid' ? 1.1 : 1));

    for (let p = 0; p < petals; p++) {
      const isOuter = p % 2 === 1;
      const a =
        kind === 'orchid'
          ? [0, Math.PI * 0.48, -Math.PI * 0.48, Math.PI * 0.82, -Math.PI * 0.82][p % 5]
          : (p / petals) * Math.PI * 2;
      const len =
        kind === 'orchid'
          ? s * (p === 1 || p === 2 ? 1.02 : p === 0 ? 0.9 : 0.82)
          : kind === 'rose'
            ? s * (0.62 + (p / Math.max(1, petals - 1)) * 0.36)
            : s * (isOuter ? 1 : 0.88);
      const widthScale =
        kind === 'orchid'
          ? p === 1 || p === 2
            ? 0.46
            : 0.3
          : kind === 'rose'
            ? 0.34
            : 0.3 * (isOuter ? 0.8 : 1);

      for (let i = 0; i < ptsPerPetal; i++) {
        const u = Math.sqrt(R());
        let v = R() * 2 - 1;
        const edge = R() < 0.22;
        if (edge) v = Math.sign(v || 1) * (0.93 + R() * 0.07);
        const vein = R() < 0.07;
        if (vein) v *= 0.04;

        const w = Math.sin(Math.PI * Math.pow(u, kind === 'orchid' ? 0.68 : 0.85)) * s * widthScale;
        const rad = len * u * (1 - 0.12 * u * u);
        const curlDrop = kind === 'rose' ? 0.38 : 0.55;
        const h = len * (0.75 * u - curlDrop * u * u * u) + Math.abs(v) * w * (kind === 'rose' ? 0.48 : 0.35);
        const ac = v * w;
        const rawLight = vein ? 92 : edge ? 78 : 88 - 50 * u + R() * 8;
        const light = Math.max(24, Math.min(96, Math.round(rawLight + lightBase)));
        const hShift = hue + (u < 0.3 ? 25 : 0);

        add(
          rad * Math.cos(a) - ac * Math.sin(a),
          -h,
          rad * Math.sin(a) + ac * Math.cos(a),
          `hsl(${hShift},${sat}%,${light}%)`,
          edge || vein ? 1.55 : 1.15,
          u * 0.35
        );
      }
    }

    // Glowing golden curved stamens with bright pollen tips
    const stamenCount = kind === 'rose' ? 8 : 6;
    const stamenSteps = compact ? 18 : 28;
    for (let k = 0; k < stamenCount; k++) {
      const a = (k / stamenCount) * Math.PI * 2 + 0.5;
      const l = s * (kind === 'rose' ? 0.46 + R() * 0.18 : 0.6 + R() * 0.2);
      for (let i = 0; i < stamenSteps; i++) {
        const u = i / Math.max(1, stamenSteps - 1);
        const isTip = i > stamenSteps - 4;
        add(
          Math.cos(a) * u * u * l * 0.45,
          -u * l,
          Math.sin(a) * u * u * l * 0.45,
          isTip ? '#ffd36a' : '#f3e9b0',
          isTip ? 2.6 : 1.05,
          0.28
        );
      }
    }

    // Graceful curved green stem from gathered base up to each flower head
    const stemPts = compact ? 220 : 400;
    for (let i = 0; i < stemPts; i++) {
      const u = R();
      const px = cx * (1 - u) * (1 - u);
      const pz = cz * (1 - u) * (1 - u);
      const py = cy + (210 - cy) * u;
      P.push({
        cx: 0,
        cy: 210,
        cz: 0,
        tx: px + (R() - 0.5) * 4,
        ty: py,
        tz: pz + (R() - 0.5) * 4,
        col: `hsl(${spec.stemHue},45%,${Math.round(30 + R() * 28)}%)`,
        sz: 1.2,
        delay: 0,
        ph: R() * 6.283,
      });
    }
  }

  // Slender arching pointed leaves with bright central vein
  const leafPts = compact ? 260 : 500;
  for (let l = 0; l < spec.leafCount; l++) {
    const a = (l / spec.leafCount) * Math.PI * 2 + 0.4;
    for (let i = 0; i < leafPts; i++) {
      const u = R();
      const v = R() * 2 - 1;
      const w = Math.sin(Math.PI * u) * 20;
      const r = u * 172;
      const isVein = Math.abs(v) < 0.08;
      P.push({
        cx: 0,
        cy: 200,
        cz: 0,
        tx: Math.cos(a) * r - Math.sin(a) * v * w,
        ty: 200 - u * 190 + u * u * 90,
        tz: Math.sin(a) * r + Math.cos(a) * v * w,
        col: `hsl(${spec.leafHue + R() * 24},42%,${isVein ? 72 : Math.round(25 + R() * 22)}%)`,
        sz: isVein ? 1.3 : 1.1,
        delay: 0,
        ph: R() * 6.283,
      });
    }
  }

  return P;
}

export function Bouquet3DViewer({
  bouquetId,
  colorHarmony,
  backgroundTheme,
  visualEffect,
  customBouquet = null,
  studioMode = false,
  emptyHint,
  bloomProgress = 1,
  heroReveal = false,
  minimalChrome = false,
  className = '',
  onSwitchToPhoto,
  showPhotoToggle = true,
  caption,
  hintLabel = 'Drag to rotate · Pinch or scroll to zoom',
}: Bouquet3DViewerProps) {
  const { t } = useLocale();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [autoRotate, setAutoRotate] = useState(!studioMode);
  const [activePreset, setActivePreset] = useState<CameraPreset>('front');

  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;
  const externalBloomRef = useRef(bloomProgress);
  externalBloomRef.current = bloomProgress;
  const heroRevealRef = useRef(heroReveal);
  heroRevealRef.current = heroReveal;
  const visualEffectRef = useRef(visualEffect);
  visualEffectRef.current = visualEffect;

  const isCompactDevice = () =>
    typeof window !== 'undefined' &&
    (window.matchMedia('(max-width: 768px)').matches ||
      (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4));

  const specRef = useRef<BouquetHologramSpec>(
    customBouquet ? specFromCustomBouquet(customBouquet) : getBouquetSpec(bouquetId, colorHarmony)
  );
  const particlesRef = useRef<Particle[]>([]);
  const mountedSeedRef = useRef<number>(20261223);

  // Interactive camera & bloom refs (no React re-render per frame!)
  const viewRef = useRef({
    ry: 0,
    rx: -0.22,
    zoom: 1.0,
    targetRy: 0,
    targetRx: -0.22,
    targetZoom: 1.0,
    transitioning: false,
    open: studioMode ? 1.0 : 0.02,
    openTarget: 1.0,
  });

  const template = getBouquetById(bouquetId);
  const bouquetName = t.bouquets[bouquetId]?.name ?? 'ETERNA';
  const bgCfg = BG_TINTS[backgroundTheme] ?? BG_TINTS['obsidian-velvet'];

  // Rebuild particle cloud in-place when spec changes so camera & live editing stay smooth
  useEffect(() => {
    const seedMap: Record<BouquetId, number> = {
      'eternal-bloom': 20261223,
      'pink-love': 20260114,
      'forever-red': 20260214,
      'pure-elegance': 20260308,
      'sweet-dreams': 20260420,
      'golden-heart': 20260525,
    };
    const nextSpec = customBouquet
      ? specFromCustomBouquet(customBouquet)
      : getBouquetSpec(bouquetId, colorHarmony);
    const seed = seedMap[bouquetId] ?? 20261223;
    mountedSeedRef.current = seed;
    specRef.current = nextSpec;
    particlesRef.current = buildParticles(nextSpec, isCompactDevice(), seed);
    if (!studioMode) {
      viewRef.current.open = 0.02;
      viewRef.current.openTarget = 1.0;
    } else {
      viewRef.current.open = 1.0;
      viewRef.current.openTarget = 1.0;
    }
  }, [bouquetId, colorHarmony, customBouquet, studioMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const compact = isCompactDevice();
    if (particlesRef.current.length === 0 && specRef.current.flowers.length > 0) {
      particlesRef.current = buildParticles(specRef.current, compact, mountedSeedRef.current);
    }

    const R = createRng(99117);
    const starCount = compact ? 95 : 165;
    const stars = Array.from({ length: starCount }, () => ({
      x: R(),
      y: R(),
      s: R() * 1.8 + 0.45,
      p: R() * 6.283,
    }));

    const petalCount = compact ? 22 : 38;
    const petals = Array.from({ length: petalCount }, () => ({
      x: R(),
      y: R(),
      s: R() * 3.8 + 2.0,
      p: R() * 6.283,
    }));

    let W = 1;
    let H = 1;
    let D = 1;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      D = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 2);
      W = Math.max(1, Math.round(rect.width * D));
      H = Math.max(1, Math.round(rect.height * D));
      canvas.width = W;
      canvas.height = H;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Smooth bud -> full bloom open only when not live-editing in Studio
    if (!studioMode) {
      viewRef.current.open = 0.02;
      viewRef.current.openTarget = 1.0;
    }

    // Multi-touch pointer tracking for drag-rotate AND pinch-to-zoom on mobile
    const activePointers = new Map<number, { x: number; y: number }>();
    let lastPinchDist = 0;

    const onPointerDown = (e: PointerEvent) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      viewRef.current.transitioning = false;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture isn't supported
      }
      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const prev = activePointers.get(e.pointerId);
      if (!prev) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 1) {
        viewRef.current.ry += dx * 0.008;
        viewRef.current.rx = Math.max(-0.92, Math.min(0.42, viewRef.current.rx - dy * 0.005));
      } else if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (lastPinchDist > 0) {
          const ratio = dist / lastPinchDist;
          viewRef.current.zoom = Math.max(0.6, Math.min(2.1, viewRef.current.zoom * ratio));
        }
        lastPinchDist = dist;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) lastPinchDist = 0;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      viewRef.current.transitioning = false;
      viewRef.current.zoom = Math.max(0.6, Math.min(2.1, viewRef.current.zoom - e.deltaY * 0.001));
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    let rafId = 0;
    let disposed = false;
    let hidden = document.hidden;
    let lastMs = performance.now();
    let elapsed = 0;

    const frame = (ms: number) => {
      if (disposed || hidden) return;
      const dt = Math.min(0.05, Math.max(0.001, (ms - lastMs) * 0.001));
      lastMs = ms;
      elapsed += dt;

      const v = viewRef.current;
      // Smoothly ease open toward target (~2.5s opening choreography)
      const desiredOpen = Math.min(v.openTarget, Math.max(0, externalBloomRef.current));
      v.open += Math.max(-dt / 2.2, Math.min(dt / 2.5, desiredOpen - v.open));

      if (v.transitioning) {
        const k = 1 - Math.exp(-6 * dt);
        v.ry += (v.targetRy - v.ry) * k;
        v.rx += (v.targetRx - v.rx) * k;
        v.zoom += (v.targetZoom - v.zoom) * k;
        if (
          Math.abs(v.targetRy - v.ry) < 0.005 &&
          Math.abs(v.targetRx - v.rx) < 0.005 &&
          Math.abs(v.targetZoom - v.zoom) < 0.005
        ) {
          v.transitioning = false;
        }
      } else if (activePointers.size === 0 && autoRotateRef.current) {
        v.ry += dt * 0.18;
      }

      // Transparent clear so the dark floral photo behind the canvas shines softly through!
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);

      // Luminous additive composite matching the user's attached reference file
      ctx.globalCompositeOperation = 'lighter';

      const spec = specRef.current;
      const particles = particlesRef.current;
      const showMoon = spec.showMoon !== false;
      const showStars = spec.showStars !== false;
      const showPetals = spec.showPetals !== false;

      // Soft central magenta / mood aura behind the bouquet
      const glowRadius = Math.min(W, H) * 0.6;
      const glow = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, glowRadius);
      const glowBoost = visualEffectRef.current === 'candle-glow' ? 0.08 : 0;
      glow.addColorStop(0, `rgba(${spec.glowRgba},${0.14 + v.open * bgCfg.glowAlpha + glowBoost})`);
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // Subtle crescent moon in the upper-right sky
      if (showMoon) {
        const moonX = W * 0.84;
        const moonY = H * 0.14;
        const moonR = Math.max(14, Math.min(W, H) * 0.045);
        const mHalo = ctx.createRadialGradient(moonX, moonY, moonR * 0.2, moonX, moonY, moonR * 3.1);
        mHalo.addColorStop(0, 'rgba(247,234,210,0.22)');
        mHalo.addColorStop(0.45, 'rgba(180,196,232,0.08)');
        mHalo.addColorStop(1, 'transparent');
        ctx.fillStyle = mHalo;
        ctx.beginPath();
        ctx.arc(moonX, moonY, moonR * 3.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.82;
        ctx.fillStyle = spec.moonColor;
        ctx.beginPath();
        ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
        ctx.fill();
        // Carve subtle crescent shadow
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = bgCfg.base;
        ctx.beginPath();
        ctx.arc(moonX - moonR * 0.36, moonY - moonR * 0.18, moonR * 0.88, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 1;
      }

      // Twinkling night stars
      if (showStars) {
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          const tw = 0.3 + 0.32 * Math.sin(elapsed * 2 + s.p);
          ctx.fillStyle = `rgba(255,235,200,${tw})`;
          ctx.fillRect(s.x * W, s.y * H, s.s * D, s.s * D);
        }
      }

      // 3D perspective projection matching the reference file
      const revealScale = heroRevealRef.current ? 0.58 + v.open * 0.62 : 1.0;
      const sc = Math.min(W / 430, H / 560) * v.zoom * revealScale;
      const cy = Math.cos(v.ry);
      const sy = Math.sin(v.ry);
      const cx = Math.cos(v.rx);
      const sx = Math.sin(v.rx);
      const centerY = H * (heroRevealRef.current ? 0.54 - v.open * 0.04 : 0.5);

      const openVal = v.open;
      if (openVal > 0.005) {
        const baseAlpha = Math.min(1, openVal * 3) * 0.82;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          let k = Math.max(0, Math.min(1, (openVal - p.delay) / Math.max(0.1, 1 - p.delay)));
          k = k * k * (3 - 2 * k);

          const sway = Math.sin(elapsed * 1.3 + p.tx * 0.02) * 3.2 * k;
          const tw = 0.76 + 0.24 * Math.sin(elapsed * 3.0 + p.ph);

          const px = p.cx + (p.tx - p.cx) * k + sway;
          const py = p.cy + (p.ty - p.cy) * k;
          const pz = p.cz + (p.tz - p.cz) * k;

          const x1 = px * cy - pz * sy;
          const z1 = px * sy + pz * cy;
          const y1 = py * cx - z1 * sx;
          const z2 = py * sx + z1 * cx;
          const f = 700 / Math.max(120, 700 + z2);

          const sxPos = W * 0.5 + x1 * f * sc;
          const syPos = centerY + y1 * f * sc;
          const ptSize = Math.max(1, p.sz * f * sc * 1.15);

          ctx.globalAlpha = baseAlpha * tw;
          ctx.fillStyle = p.col;
          ctx.fillRect(sxPos, syPos, ptSize, ptSize);
        }
      }

      // Soft floating falling petals colored to match each bouquet
      if (showPetals) {
        const petalOpacity = visualEffectRef.current === 'falling-petals' ? 0.65 : 0.45;
        ctx.globalAlpha = openVal * petalOpacity;
        ctx.fillStyle = spec.petalColor;
        for (let i = 0; i < petals.length; i++) {
          const pt = petals[i];
          pt.y = (pt.y + dt * 0.045) % 1;
          ctx.beginPath();
          ctx.ellipse(
            pt.x * W + Math.sin(elapsed + pt.p) * 28 * D,
            pt.y * H,
            pt.s * D,
            pt.s * D * 0.55,
            elapsed + pt.p,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden && !disposed) {
        lastMs = performance.now();
        rafId = window.requestAnimationFrame(frame);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    rafId = window.requestAnimationFrame(frame);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
    };
  }, [bgCfg.base, bgCfg.glowAlpha, studioMode]);

  const applyPreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    const p = PRESET_VIEWS[preset];
    viewRef.current.targetRy = p.ry;
    viewRef.current.targetRx = p.rx;
    viewRef.current.targetZoom = p.zoom;
    viewRef.current.transitioning = true;
  };

  const handleReplayBloom = () => {
    viewRef.current.open = 0.02;
    viewRef.current.openTarget = 1.0;
  };

  const handleReset = () => {
    setAutoRotate(true);
    applyPreset('front');
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden border border-[#F5EFE8]/12 ${className}`}
      style={{ backgroundColor: bgCfg.base }}
      aria-label={caption || bouquetName}
    >
      {/* Dark moody floral photo softly behind the luminous 3D flowers ("fondo de flores oscurito") */}
      <img
        src={template.imageUrl}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover object-center opacity-[0.26] blur-[2px] saturate-[0.72] brightness-[0.65]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 50% 48%, rgba(10,7,19,0.42) 0%, ${bgCfg.scrim} 68%, ${bgCfg.base} 100%)`,
        }}
      />

      {/* Luminous 3D-projected particle flowers canvas (NO box!) */}
      <canvas
        ref={canvasRef}
        className="relative z-[1] block h-full w-full cursor-grab touch-none active:cursor-grabbing"
      />

      {customBouquet && customBouquet.flowers.length === 0 && emptyHint && (
        <div className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center px-6 text-center">
          <p className="max-w-xs border border-[#D4AF7A]/25 bg-[#0a0713]/70 px-5 py-3 font-serif text-lg italic text-[#E8DFD3]">
            {emptyHint}
          </p>
        </div>
      )}

      {/* Top minimal overlay bar with ALWAYS-VISIBLE 3D / Foto segmented buttons */}
      {!minimalChrome && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 px-3 py-3">
          <span className="truncate border border-[#F5EFE8]/12 bg-[#0a0713]/85 px-2.5 py-1 text-[11px] tracking-[0.06em] text-[#E8DFD3]">
            {caption || bouquetName}
          </span>

          {showPhotoToggle && onSwitchToPhoto && (
            <div
              role="group"
              aria-label={bouquetName}
              className="pointer-events-auto inline-flex shrink-0 border border-[#F5EFE8]/22 bg-[#0a0713]/92 p-0.5"
            >
              <button
                type="button"
                aria-pressed="true"
                className="min-h-[30px] bg-[#D4AF7A] px-3 text-[11px] font-medium text-[#0A0608]"
              >
                {t.viewer.mode3d}
              </button>
              <button
                type="button"
                onClick={onSwitchToPhoto}
                aria-pressed="false"
                className="min-h-[30px] px-3 text-[11px] font-medium text-[#E8DFD3] transition-colors hover:text-[#F5EFE8]"
              >
                {t.viewer.modePhoto}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Bottom compact camera & animation dock */}
      {!minimalChrome && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-1.5 px-3 pb-3">
          <p className="hidden text-[11px] text-[#C4B3A8]/85 sm:block">{hintLabel}</p>

          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1 border border-[#F5EFE8]/14 bg-[#0a0713]/92 p-1">
            {(['front', 'side', 'top', 'detail'] as CameraPreset[]).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`min-h-[30px] px-2.5 text-[11px] transition-colors ${
                  activePreset === preset
                    ? 'border border-[#D4AF7A]/55 bg-[#D4AF7A]/22 text-[#F5EFE8]'
                    : 'border border-transparent text-[#C4B3A8] hover:text-[#F5EFE8]'
                }`}
              >
                {t.viewer[preset]}
              </button>
            ))}

            <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-[#F5EFE8]/15" />

            <button
              type="button"
              onClick={handleReplayBloom}
              className="inline-flex min-h-[30px] items-center gap-1 border border-transparent px-2.5 text-[11px] text-[#D4AF7A] transition-colors hover:border-[#D4AF7A]/45 hover:text-[#F5EFE8]"
              title={t.viewer.bloom}
            >
              <Sparkles className="h-3 w-3" />
              <span>{t.viewer.bloom}</span>
            </button>

            <button
              type="button"
              onClick={() => setAutoRotate((prev) => !prev)}
              title={t.viewer.toggleRotation}
              className={`min-h-[30px] px-2.5 text-[11px] transition-colors ${
                autoRotate
                  ? 'border border-[#D4AF7A]/40 bg-[#D4AF7A]/14 text-[#F5EFE8]'
                  : 'border border-transparent text-[#C4B3A8] hover:text-[#F5EFE8]'
              }`}
            >
              {autoRotate ? t.viewer.spin : t.viewer.still}
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label={t.viewer.resetView}
              title={t.viewer.resetView}
              className="inline-flex min-h-[30px] min-w-[30px] items-center justify-center border border-transparent text-[#C4B3A8] transition-colors hover:text-[#F5EFE8]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
