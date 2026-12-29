'use client'

import { useEffect, useRef, useState } from 'react'
import { Maximize2, X } from 'lucide-react'
import DemoBadge from '@/components/media/DemoBadge'
import MediaImage from '@/components/media/MediaImage'
import { translate } from '@/lib/i18n/translate'
import type { Locale } from '@/lib/i18n/types'
import { cn } from '@/lib/utils/cn'
import { trackVisualProof, type VisualProofSource } from '@/lib/visual-proof/analytics'
import type { PublicMedia } from '@/lib/visual-proof/media'

type Frame = { media: PublicMedia; label?: string; tone?: 'before' | 'after' }

/** Counts one impression, only once the media is actually on screen. */
export function useImpression(
  ref: React.RefObject<HTMLElement | null>,
  props: Parameters<typeof trackVisualProof>[1],
) {
  const seen = useRef(false)
  const { source, kind, category } = props
  useEffect(() => {
    const el = ref.current
    if (!el || seen.current || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || seen.current) return
        seen.current = true
        trackVisualProof('media_preview_view', { source, kind, category })
        observer.disconnect()
      },
      { threshold: 0.5 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, source, kind, category])
}

function Frames({
  frames,
  locale,
  source,
  category,
  priority,
  frameClassName,
}: {
  frames: Frame[]
  locale: Locale
  source: VisualProofSource
  category?: string
  priority?: boolean
  frameClassName?: string
}) {
  const t = (k: string, v?: Record<string, string | number>) => translate(locale, `visualProof.${k}`, v)
  const root = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState<Frame | null>(null)
  const kind = frames.length > 1 ? ('before_after' as const) : ('image' as const)
  useImpression(root, { source, kind, category })

  useEffect(() => {
    if (open && dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [open])

  const isDemo = frames.some((f) => f.media.isDemo)

  return (
    <div ref={root} data-testid={kind === 'before_after' ? 'vp-before-after' : 'vp-image'}>
      <div className={cn('grid gap-1.5', frames.length > 1 && 'grid-cols-2')}>
        {frames.map((frame) => (
          <button
            key={frame.media.id}
            type="button"
            onClick={() => {
              setOpen(frame)
              trackVisualProof('portfolio_case_open', { source, kind, category })
            }}
            aria-label={t('enlarge', { label: [frame.label, frame.media.alt].filter(Boolean).join(' — ') })}
            className={cn(
              'relative block w-full overflow-hidden rounded-[var(--radius-md)] bg-muted focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary',
              frames.length > 1 ? 'aspect-[4/5] sm:aspect-[4/3]' : 'aspect-[4/3]',
              frameClassName,
            )}
          >
            <MediaImage
              src={frame.media.src}
              alt={frame.media.alt}
              sizes="(min-width: 1024px) 320px, 50vw"
              priority={priority}
              errorLabel={t('mediaError')}
            />
            {frame.label ? (
              <span
                className={cn(
                  'absolute start-2 top-2 rounded-md px-2 py-1 text-xs font-extrabold leading-none',
                  frame.tone === 'after' ? 'bg-secondary text-secondary-foreground' : 'bg-white text-foreground',
                )}
              >
                {frame.label}
              </span>
            ) : null}
            <span aria-hidden className="absolute bottom-2 end-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-primary">
              <Maximize2 size={15} />
            </span>
          </button>
        ))}
      </div>
      {isDemo ? <DemoBadge locale={locale} className="mt-2" /> : null}
      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
        aria-label={open?.label ?? open?.media.alt}
        className="w-[min(92vw,800px)] max-w-none rounded-[var(--radius-lg)] bg-card p-0 text-foreground backdrop:bg-[#0b1a30]/80"
      >
        {open ? (
          <div className="p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 ps-1">
                {open.label ? <p className="font-extrabold">{open.label}</p> : null}
                {open.media.isDemo ? <DemoBadge locale={locale} /> : null}
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => dialog.current?.close()}
                aria-label={t('close')}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-muted"
              >
                <X size={20} aria-hidden />
              </button>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-md)] bg-muted">
              <MediaImage src={open.media.src} alt={open.media.alt} sizes="800px" errorLabel={t('mediaError')} contain />
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  )
}

type Common = { locale: Locale; source: VisualProofSource; category?: string; priority?: boolean; frameClassName?: string }

export function ZoomableImage({ media, ...rest }: Common & { media: PublicMedia }) {
  return <Frames frames={[{ media }]} {...rest} />
}

export default function BeforeAfter({
  before,
  after,
  ...rest
}: Common & { before: PublicMedia; after: PublicMedia }) {
  return (
    <Frames
      frames={[
        { media: before, label: translate(rest.locale, 'visualProof.before'), tone: 'before' },
        { media: after, label: translate(rest.locale, 'visualProof.after'), tone: 'after' },
      ]}
      {...rest}
    />
  )
}
