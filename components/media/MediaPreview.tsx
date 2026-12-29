import { Play } from 'lucide-react'
import DemoBadge from '@/components/media/DemoBadge'
import MediaImage from '@/components/media/MediaImage'
import { translate } from '@/lib/i18n/translate'
import type { Locale } from '@/lib/i18n/types'
import { cn } from '@/lib/utils/cn'
import { stillSrc, type PublicMedia } from '@/lib/visual-proof/media'

export function PlayGlyph({ seconds, locale }: { seconds?: number; locale: Locale }) {
  return (
    <span className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-primary shadow-lg">
        <Play size={24} fill="currentColor" className="translate-x-0.5" />
      </span>
      {seconds ? (
        <span className="absolute bottom-2 end-2 rounded-md bg-[#0b1a30]/90 px-2 py-1 text-xs font-bold leading-none text-white">
          {translate(locale, 'visualProof.seconds', { n: seconds })}
        </span>
      ) : null}
    </span>
  )
}

/**
 * Static preview: image, video poster, or a neutral fallback.
 * Server-renderable; playback lives in AccessibleVideo.
 */
export default function MediaPreview({
  media,
  fallbackLabel,
  locale = 'he',
  sizes = '(min-width: 1024px) 360px, 100vw',
  ratio = '4/3',
  priority,
  className,
}: {
  media: PublicMedia | null
  fallbackLabel: string
  locale?: Locale
  sizes?: string
  ratio?: '4/3' | '16/9'
  priority?: boolean
  className?: string
}) {
  return (
    <span
      data-testid={media ? 'vp-media-preview' : 'vp-media-fallback'}
      data-kind={media?.kind ?? 'none'}
      className={cn(
        'relative block w-full overflow-hidden bg-muted',
        ratio === '16/9' ? 'aspect-video' : 'aspect-[4/3]',
        className,
      )}
    >
      {media ? (
        <>
          <MediaImage
            src={stillSrc(media)}
            alt={media.alt}
            sizes={sizes}
            priority={priority}
            errorLabel={translate(locale, 'visualProof.mediaError')}
          />
          {media.kind === 'video' ? (
            <PlayGlyph seconds={media.durationSeconds} locale={locale} />
          ) : null}
          {media.isDemo ? (
            <DemoBadge locale={locale} className="absolute start-2 top-2" />
          ) : null}
        </>
      ) : (
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(135deg,hsl(var(--muted)),hsl(218_30%_90%))]"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-card text-2xl font-extrabold text-primary shadow-sm">
            {fallbackLabel.trim().charAt(0)}
          </span>
        </span>
      )}
    </span>
  )
}
