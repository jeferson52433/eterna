import { BouquetId, BouquetTemplate, ColorHarmonyId, RibbonStyleId, WrappingStyleId } from '../../types/eterna';

/**
 * All six signature ETERNA bouquets now have custom luminous 3D flower compositions
 * and tailored night-sky particle palettes.
 */
export const HOLOGRAM_READY_BOUQUETS: ReadonlySet<BouquetId> = new Set<BouquetId>([
  'eternal-bloom',
  'pink-love',
  'forever-red',
  'pure-elegance',
  'sweet-dreams',
  'golden-heart',
]);

export function isHologramReady(bouquetId: BouquetId): boolean {
  return HOLOGRAM_READY_BOUQUETS.has(bouquetId);
}

export type BouquetRenderMode = 'studio-image' | 'three-hologram';

export interface BouquetRenderConfig {
  mode: BouquetRenderMode;
  template: BouquetTemplate;
  colorHarmony: ColorHarmonyId;
  wrappingStyle: WrappingStyleId;
  ribbonStyle: RibbonStyleId;
  autoRotate?: boolean;
}

export function resolveBouquetRenderMode(template: BouquetTemplate): BouquetRenderMode {
  return isHologramReady(template.id) ? 'three-hologram' : 'studio-image';
}
