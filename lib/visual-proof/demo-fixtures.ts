import { isDemoDataMode } from '@/lib/data/demo-mode'
import type { Locale } from '@/lib/i18n/types'
import {
  DEMO_MEDIA_PREFIX,
  pickPreview,
  toPublicCase,
  toPublicPortfolio,
  type MediaRecord,
  type PortfolioCase,
  type PortfolioCaseRecord,
  type PublicMedia,
} from '@/lib/visual-proof/media'

/**
 * Self-made illustrations for the Visual Proof demo. They depict no real job,
 * customer or professional.
 */
type L = Record<Locale, string>
type SceneKey = 'pipe' | 'faucet' | 'light' | 'ac' | 'wall'

const SCENES: Record<
  SceneKey,
  { slug: string; title: L; summary: L; before: L; after: L }
> = {
  pipe: {
    slug: 'plumbing',
    title: { he: 'נזילה מתחת לכיור', en: 'Leak under the sink' },
    summary: {
      he: 'הסיפון הישן הוחלף, החיבורים נאטמו והאזור יובש.',
      en: 'The old trap was replaced, joints sealed and the area dried.',
    },
    before: { he: 'איור: סיפון חלוד שמטפטף לשלולית', en: 'Illustration: rusty trap dripping into a puddle' },
    after: { he: 'איור: סיפון חדש ויבש', en: 'Illustration: new, dry sink trap' },
  },
  faucet: {
    slug: 'plumbing',
    title: { he: 'ברז מטפטף', en: 'Dripping tap' },
    summary: { he: 'הברז הוחלף ונבדק שאין טפטוף.', en: 'The tap was replaced and checked for drips.' },
    before: { he: 'איור: ברז ישן שמטפטף', en: 'Illustration: old dripping tap' },
    after: { he: 'איור: ברז חדש מעל כיור נקי', en: 'Illustration: new tap over a clean sink' },
  },
  light: {
    slug: 'electricity',
    title: { he: 'גוף תאורה שבור', en: 'Broken light fixture' },
    summary: { he: 'החיווט סודר והותקן גוף תאורה חדש.', en: 'Wiring was fixed and a new fixture installed.' },
    before: { he: 'איור: חדר חשוך וגוף תאורה תלוי על חוטים', en: 'Illustration: dark room, fixture hanging by its wires' },
    after: { he: 'איור: גוף תאורה חדש ודולק', en: 'Illustration: new fixture, switched on' },
  },
  ac: {
    slug: 'ac',
    title: { he: 'מזגן מטפטף', en: 'Dripping air conditioner' },
    summary: { he: 'הניקוז נפתח, המסננים נוקו והיחידה יושרה.', en: 'Drain cleared, filters cleaned and the unit leveled.' },
    before: { he: 'איור: מזגן מלוכלך שמטפטף על הקיר', en: 'Illustration: dirty air conditioner dripping on the wall' },
    after: { he: 'איור: מזגן נקי שמוציא אוויר קר', en: 'Illustration: clean air conditioner blowing cool air' },
  },
  wall: {
    slug: 'painting',
    title: { he: 'סדק וקילוף בקיר', en: 'Cracked, peeling wall' },
    summary: { he: 'הסדק מולא, הקיר הוחלק ונצבע.', en: 'The crack was filled and the wall smoothed and painted.' },
    before: { he: 'איור: קיר סדוק ומתקלף', en: 'Illustration: cracked, peeling wall' },
    after: { he: 'איור: קיר חלק וצבוע', en: 'Illustration: smooth, painted wall' },
  },
}

function image(key: SceneKey, phase: 'before' | 'after', locale: Locale): MediaRecord {
  return {
    id: `demo-${key}-${phase}`,
    scope: 'portfolio',
    origin: 'demo',
    kind: 'image',
    status: 'approved',
    consentRecordedAt: null,
    src: `${DEMO_MEDIA_PREFIX}${key}-${phase}.webp`,
    alt: SCENES[key][phase][locale],
    width: 800,
    height: 600,
  }
}

function pair(key: SceneKey, locale: Locale): PortfolioCaseRecord {
  const s = SCENES[key]
  return {
    id: `demo-${key}`,
    categorySlug: s.slug,
    title: s.title[locale],
    summary: s.summary[locale],
    before: image(key, 'before', locale),
    after: image(key, 'after', locale),
  }
}

function single(key: SceneKey, locale: Locale): PortfolioCaseRecord {
  const s = SCENES[key]
  return {
    id: `demo-${key}-single`,
    categorySlug: s.slug,
    title: s.title[locale],
    summary: s.summary[locale],
    media: image(key, 'after', locale),
  }
}

function video(locale: Locale): PortfolioCaseRecord {
  const he = locale === 'he'
  const title = he ? 'תיקון נזילה בשלושה שלבים' : 'A leak repair in three steps'
  return {
    id: 'demo-pipe-video',
    categorySlug: 'plumbing',
    title,
    summary: he ? 'סרטון מאויר ללא קול.' : 'Silent illustrated clip.',
    media: {
      id: 'demo-pipe-video-clip',
      scope: 'portfolio',
      origin: 'demo',
      kind: 'video',
      status: 'approved',
      consentRecordedAt: null,
      src: `${DEMO_MEDIA_PREFIX}pipe-repair.mp4`,
      altSource: { src: `${DEMO_MEDIA_PREFIX}pipe-repair.webm`, type: 'video/webm' },
      posterSrc: `${DEMO_MEDIA_PREFIX}pipe-before.webp`,
      alt: title,
      width: 640,
      height: 480,
      durationSeconds: 11,
      captions: [
        { start: 0, end: 3.7, text: he ? 'התקלה: מים מטפטפים מהחיבור.' : 'The fault: water drips from the joint.' },
        { start: 3.7, end: 7.2, text: he ? 'התיקון: מחליפים את החלק הפגום.' : 'The repair: the faulty part is replaced.' },
        { start: 7.2, end: 12, text: he ? 'התוצאה: צנרת חדשה ורצפה יבשה.' : 'The result: new piping and a dry floor.' },
      ],
    },
  }
}

/** Demo catalog ids (mock/demo-seed). Everyone else shows the no-media state. */
function recordsFor(id: string, locale: Locale): PortfolioCaseRecord[] {
  switch (id) {
    case '1':
      return [pair('pipe', locale), video(locale), single('faucet', locale)]
    case '2':
      return [pair('faucet', locale)]
    case '5':
      return [video(locale)]
    case '10':
      return [pair('light', locale)]
    case '20':
      return [pair('ac', locale)]
    case '36':
      return [pair('wall', locale)]
    default:
      return []
  }
}

export function getPortfolio(professionalId: string, locale: Locale): PortfolioCase[] {
  if (!isDemoDataMode()) return []
  return toPublicPortfolio(recordsFor(professionalId, locale))
}

export function getPortfolioPreview(professionalId: string, locale: Locale): PublicMedia | null {
  return pickPreview(getPortfolio(professionalId, locale))
}

export function getShowcaseCase(locale: Locale): PortfolioCase | null {
  return toPublicCase(pair('pipe', locale))
}

export function getShowcaseVideo(locale: Locale): PortfolioCase | null {
  return toPublicCase(video(locale))
}

/** The landing page is allowed one clearly labeled illustration in any mode. */
export function getLandingShowcase(): { pair: PortfolioCase; clip: PortfolioCase } {
  return {
    pair: toPublicCase(pair('pipe', 'he'), { allowDemo: true })!,
    clip: toPublicCase(video('he'), { allowDemo: true })!,
  }
}
