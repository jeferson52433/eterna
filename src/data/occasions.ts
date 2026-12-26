import { BouquetId, ColorHarmonyId, Locale, OpeningStyleId } from '../types/eterna';

export type OccasionId = 'birthday' | 'anniversary' | 'valentines' | 'thank-you' | 'just-because';

export interface OccasionTemplate {
  id: OccasionId;
  bouquetId: BouquetId;
  openingStyle: OpeningStyleId;
  colorHarmony: ColorHarmonyId;
  dedication: Record<Locale, string>;
  label: Record<Locale, string>;
  subtitle: Record<Locale, string>;
}

export const OCCASION_TEMPLATES: OccasionTemplate[] = [
  {
    id: 'birthday',
    bouquetId: 'sweet-dreams',
    openingStyle: 'personal-surprise',
    colorHarmony: 'champagne-gold',
    label: {
      es: 'Cumpleaños',
      en: 'Birthday',
      de: 'Geburtstag',
    },
    subtitle: {
      es: 'Dulzura luminosa para celebrar un nuevo año.',
      en: 'Luminous warmth to celebrate another year.',
      de: 'Leuchtende Wärme für ein neues Lebensjahr.',
    },
    dedication: {
      es: 'Que este nuevo año te traiga calma, luz y razones infinitas para sonreír.',
      en: 'May this new year bring you quiet joy, warm light, and endless reasons to smile.',
      de: 'Möge dieses neue Jahr dir Ruhe, Licht und unzählige Gründe zum Lächeln schenken.',
    },
  },
  {
    id: 'anniversary',
    bouquetId: 'eternal-bloom',
    openingStyle: 'cinematic',
    colorHarmony: 'signature',
    label: {
      es: 'Aniversario',
      en: 'Anniversary',
      de: 'Jahrestag',
    },
    subtitle: {
      es: 'Un ramo eterno para honrar vuestra historia.',
      en: 'An enduring bouquet honoring your story.',
      de: 'Ein bleibender Strauß für eure gemeinsame Geschichte.',
    },
    dedication: {
      es: 'Cada día a tu lado sigue siendo mi lugar favorito del mundo.',
      en: 'Every season beside you remains my favorite place to return to.',
      de: 'Jeder Tag an deiner Seite bleibt mein liebster Ort.',
    },
  },
  {
    id: 'valentines',
    bouquetId: 'forever-red',
    openingStyle: 'love-letter',
    colorHarmony: 'velvet-crimson',
    label: {
      es: 'San Valentín',
      en: "Valentine's Day",
      de: 'Valentinstag',
    },
    subtitle: {
      es: 'Rosas carmesí y una carta sellada con cera.',
      en: 'Crimson roses paired with a wax-sealed letter.',
      de: 'Tiefrote Rosen mit einem versiegelten Brief.',
    },
    dedication: {
      es: 'Incluso en la distancia, elegiría volver a encontrarte mil veces.',
      en: 'Across any distance, I would choose to find you all over again.',
      de: 'Selbst über jede Distanz würde ich dich immer wieder wählen.',
    },
  },
  {
    id: 'thank-you',
    bouquetId: 'pure-elegance',
    openingStyle: 'magical-garden',
    colorHarmony: 'warm-ivory',
    label: {
      es: 'Gracias',
      en: 'Thank You',
      de: 'Danke',
    },
    subtitle: {
      es: 'Gratitud serena en marfil y orquídeas.',
      en: 'Quiet gratitude in ivory and orchids.',
      de: 'Stille Dankbarkeit in Elfenbein und Orchideen.',
    },
    dedication: {
      es: 'Gracias por estar, por escuchar y por hacer más ligero el camino.',
      en: 'Thank you for showing up, for listening, and for making every day lighter.',
      de: 'Danke, dass du da bist, zuhörst und jeden Weg leichter machst.',
    },
  },
  {
    id: 'just-because',
    bouquetId: 'pink-love',
    openingStyle: 'magical-garden',
    colorHarmony: 'blush-rose',
    label: {
      es: 'Solo porque sí',
      en: 'Just Because',
      de: 'Einfach so',
    },
    subtitle: {
      es: 'Un detalle inesperado cuando menos lo espera.',
      en: 'An unexpected gesture on an ordinary day.',
      de: 'Eine unerwartete Geste an einem ganz normalen Tag.',
    },
    dedication: {
      es: 'No hacía falta una fecha especial: hoy solo quería recordarte lo mucho que importas.',
      en: 'No special date required — I simply wanted to remind you how deeply you matter.',
      de: 'Es braucht keinen Anlass: Ich wollte dich einfach daran erinnern, wie wichtig du bist.',
    },
  },
];

export function getOccasionById(id: string | null): OccasionTemplate | null {
  if (!id) return null;
  return OCCASION_TEMPLATES.find((o) => o.id === id) || null;
}
