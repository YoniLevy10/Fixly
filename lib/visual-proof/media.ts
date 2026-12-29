import { isDemoDataMode } from '@/lib/data/demo-mode'

export type MediaKind = 'image' | 'video'
export type MediaStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'removed'
export type MediaOrigin = 'real' | 'demo'
export type CaptionCue = { start: number; end: number; text: string }

/** Source record. Phase 1 only fills this from local demo fixtures. */
export type MediaRecord = {
  id: string
  scope: 'portfolio' | 'evidence'
  origin: MediaOrigin
  kind: MediaKind
  status: MediaStatus
  consentRecordedAt: string | null
  src: string
  /** Optional second encoding of the same clip. */
  altSource?: { src: string; type: string }
  posterSrc?: string
  alt: string
  width: number
  height: number
  durationSeconds?: number
  captions?: CaptionCue[]
}

/** Public DTO — no moderation, consent or storage internals. */
export type PublicMedia = {
  id: string
  kind: MediaKind
  isDemo: boolean
  src: string
  altSource?: { src: string; type: string }
  posterSrc?: string
  alt: string
  width: number
  height: number
  durationSeconds?: number
  captions?: CaptionCue[]
}

export type PortfolioCaseRecord = {
  id: string
  categorySlug: string
  title: string
  summary: string
  before?: MediaRecord
  after?: MediaRecord
  media?: MediaRecord
}

export type PortfolioCase = {
  id: string
  categorySlug: string
  title: string
  summary: string
  isDemo: boolean
  before?: PublicMedia
  after?: PublicMedia
  media?: PublicMedia
}

export const DEMO_MEDIA_PREFIX = '/visual-proof-demo/'
export const MAX_PORTFOLIO_ITEMS = 6
export const MAX_PORTFOLIO_VIDEOS = 2

/** Same-origin paths or https only. Signed / tokenized URLs never go public. */
export function isSafePublicMediaUrl(url: string | undefined): url is string {
  if (!url) return false
  if (/[?&](token|signature|sig|x-amz-signature)=/i.test(url)) return false
  if (url.includes('/object/sign/')) return false
  if (url.startsWith('/')) return !url.startsWith('//') && !url.includes('..') && !url.includes('\\')
  try {
    return new URL(url).protocol === 'https:'
  } catch {
    return false
  }
}

type PublicMediaOptions = {
  /** Defaults to demo mode. Only the labeled marketing illustration overrides it. */
  allowDemo?: boolean
}

export function toPublicMedia(
  record: MediaRecord | undefined,
  options: PublicMediaOptions = {},
): PublicMedia | null {
  if (!record) return null
  if (record.scope !== 'portfolio') return null
  if (record.status !== 'approved') return null
  const isDemo = record.origin === 'demo'
  if (isDemo) {
    if (!(options.allowDemo ?? isDemoDataMode())) return null
  } else if (!record.consentRecordedAt) {
    return null
  }
  const urls = [record.src, record.posterSrc, record.altSource?.src].filter(
    (u): u is string => u !== undefined,
  )
  if (!isSafePublicMediaUrl(record.src) || !urls.every(isSafePublicMediaUrl)) return null
  // Demo assets can never be passed off as real work, and vice versa.
  if (urls.some((u) => u.startsWith(DEMO_MEDIA_PREFIX) !== isDemo)) return null
  if (record.kind === 'video' && !record.posterSrc) return null

  return {
    id: record.id,
    kind: record.kind,
    isDemo,
    src: record.src,
    altSource: record.altSource,
    posterSrc: record.posterSrc,
    alt: record.alt,
    width: record.width,
    height: record.height,
    durationSeconds: record.durationSeconds,
    captions: record.captions,
  }
}

export function toPublicCase(
  record: PortfolioCaseRecord,
  options?: PublicMediaOptions,
): PortfolioCase | null {
  const before = toPublicMedia(record.before, options)
  const after = toPublicMedia(record.after, options)
  const media = toPublicMedia(record.media, options)
  const hasPair =
    before?.kind === 'image' && after?.kind === 'image' && before.isDemo === after.isDemo
  if (!hasPair && !media) return null
  const base = {
    id: record.id,
    categorySlug: record.categorySlug,
    title: record.title,
    summary: record.summary,
  }
  return hasPair
    ? { ...base, isDemo: before.isDemo, before, after }
    : { ...base, isDemo: media!.isDemo, media: media! }
}

export function toPublicPortfolio(
  records: PortfolioCaseRecord[],
  options?: PublicMediaOptions,
): PortfolioCase[] {
  const out: PortfolioCase[] = []
  let videos = 0
  for (const record of records) {
    if (out.length >= MAX_PORTFOLIO_ITEMS) break
    const item = toPublicCase(record, options)
    if (!item) continue
    if (item.media?.kind === 'video') {
      if (videos >= MAX_PORTFOLIO_VIDEOS) continue
      videos += 1
    }
    out.push(item)
  }
  return out
}

/** One representative item for a list card. */
export function pickPreview(cases: PortfolioCase[]): PublicMedia | null {
  const first = cases[0]
  return first ? (first.after ?? first.media ?? null) : null
}

export function stillSrc(media: PublicMedia): string {
  return media.kind === 'video' ? (media.posterSrc ?? '') : media.src
}

export function captionAt(cues: CaptionCue[] | undefined, seconds: number): string {
  return cues?.find((c) => seconds >= c.start && seconds < c.end)?.text ?? ''
}

export function durationBucket(seconds: number | undefined): string {
  if (!seconds || seconds <= 0) return 'unknown'
  if (seconds <= 10) return '0-10'
  if (seconds <= 20) return '10-20'
  if (seconds <= 30) return '20-30'
  return '30+'
}
