'use client'

import { useEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import DemoBadge from '@/components/media/DemoBadge'
import MediaImage from '@/components/media/MediaImage'
import { PlayGlyph } from '@/components/media/MediaPreview'
import { translate } from '@/lib/i18n/translate'
import type { Locale } from '@/lib/i18n/types'
import { cn } from '@/lib/utils/cn'
import { trackVisualProof, type VisualProofSource } from '@/lib/visual-proof/analytics'
import { captionAt, type PublicMedia } from '@/lib/visual-proof/media'

let activeVideo: HTMLVideoElement | null = null

/** Poster only until the user presses play. One clip plays at a time. */
export default function AccessibleVideo({
  media,
  locale,
  source,
  category,
  className,
}: {
  media: PublicMedia
  locale: Locale
  source: VisualProofSource
  category?: string
  className?: string
}) {
  const t = (k: string, v?: Record<string, string | number>) => translate(locale, `visualProof.${k}`, v)
  const [state, setState] = useState<'idle' | 'active' | 'error'>('idle')
  const [time, setTime] = useState(0)
  const ref = useRef<HTMLVideoElement>(null)
  const started = useRef(false)
  const completed = useRef(false)
  const props = { source, kind: 'video' as const, category, durationSeconds: media.durationSeconds }

  useEffect(() => {
    const el = ref.current
    if (state !== 'active' || !el) return
    el.focus({ preventScroll: true })
    el.play().catch((err: unknown) => {
      if (err instanceof DOMException && err.name === 'NotSupportedError') setState('error')
    })
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([entry]) => {
            if (entry && !entry.isIntersecting) el.pause()
          })
    observer?.observe(el)
    return () => {
      observer?.disconnect()
      el.pause()
      if (activeVideo === el) activeVideo = null
    }
  }, [state])

  const caption = captionAt(media.captions, time)

  return (
    <div data-testid="vp-video" data-state={state}>
      <div className={cn('relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-md)] bg-[#0b1a30]', className)}>
        {state === 'active' ? (
          <video
            ref={ref}
            controls
            playsInline
            preload="metadata"
            poster={media.posterSrc}
            aria-label={media.alt}
            className="absolute inset-0 h-full w-full object-contain"
            onPlay={(e) => {
              const el = e.currentTarget
              if (activeVideo && activeVideo !== el) activeVideo.pause()
              activeVideo = el
              if (!started.current) {
                started.current = true
                trackVisualProof('portfolio_video_start', props)
              }
            }}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onEnded={() => {
              if (completed.current) return
              completed.current = true
              trackVisualProof('portfolio_video_complete', props)
            }}
            onError={() => setState('error')}
          >
            <source src={media.src} type="video/mp4" onError={media.altSource ? undefined : () => setState('error')} />
            {media.altSource ? (
              <source src={media.altSource.src} type={media.altSource.type} onError={() => setState('error')} />
            ) : null}
          </video>
        ) : (
          <>
            <MediaImage
              src={media.posterSrc ?? ''}
              alt=""
              sizes="(min-width: 1024px) 560px, 100vw"
              errorLabel={t('mediaError')}
            />
            {state === 'idle' ? (
              <button
                type="button"
                onClick={() => setState('active')}
                aria-label={t('play', { label: media.alt })}
                className="absolute inset-0 h-full w-full rounded-[inherit] focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-secondary"
              >
                <PlayGlyph seconds={media.durationSeconds} locale={locale} />
              </button>
            ) : (
              <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0b1a30]/85 p-4 text-center text-white">
                <p className="text-base font-bold">{t('videoError')}</p>
                <button
                  type="button"
                  onClick={() => setState('active')}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-primary"
                >
                  <RotateCcw size={16} aria-hidden />
                  {t('retry')}
                </button>
              </div>
            )}
          </>
        )}
        {media.isDemo ? <DemoBadge locale={locale} className="pointer-events-none absolute start-2 top-2" /> : null}
      </div>
      {media.captions?.length ? (
        <p data-testid="vp-captions" aria-live="polite" className="mt-2 min-h-6 text-[15px] font-medium text-foreground">
          {state === 'active' ? caption : state === 'error' ? media.captions.map((c) => c.text).join(' ') : ''}
        </p>
      ) : null}
    </div>
  )
}
