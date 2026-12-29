import Link from 'next/link'
import MediaPreview from '@/components/media/MediaPreview'
import { ctaSecondary, panel } from '@/components/media/styles'
import ProfessionalTrustSummary, {
  TrustBadge,
  priceLabel,
} from '@/components/professionals/ProfessionalTrustSummary'
import { categoryDisplayName } from '@/lib/categories/catalog'
import type { Locale } from '@/lib/i18n/types'
import { translate } from '@/lib/i18n/translate'
import { cn } from '@/lib/utils/cn'
import { getPortfolioPreview } from '@/lib/visual-proof/demo-fixtures'
import { buildTrustSummary, categorySlugFor } from '@/lib/visual-proof/trust'
import type { Professional } from '@/types/professional'

export function proCategoryLabel(pro: Professional, locale: Locale): string {
  const slug = categorySlugFor(pro.category)
  return slug ? categoryDisplayName(slug, locale, pro.category) : pro.category
}

/** Shared card for the catalog, home shelf and SEO lists. Server-renderable. */
export default function VisualProCard({
  pro,
  href,
  locale,
  layout = 'grid',
}: {
  pro: Professional
  href: string
  locale: Locale
  layout?: 'grid' | 'row' | 'shelf'
}) {
  const trust = buildTrustSummary(pro)
  const media = getPortfolioPreview(pro.id, locale)
  const meta = [proCategoryLabel(pro, locale), pro.location].filter(Boolean).join(' · ')
  const row = layout === 'row'
  // Without media, mobile list cards collapse to a compact row.
  const compact = layout === 'grid' && !media

  return (
    <article
      data-testid="vp-pro-card"
      className={cn(
        panel,
        'relative flex h-full overflow-hidden focus-within:ring-2 focus-within:ring-primary',
        row ? 'flex-row' : compact ? 'flex-row sm:flex-col' : 'flex-col',
      )}
    >
      <div className={row ? 'w-24 shrink-0 sm:w-44' : compact ? 'w-20 shrink-0 sm:w-auto' : undefined}>
        <MediaPreview
          media={media}
          fallbackLabel={pro.name}
          locale={locale}
          ratio={row ? '4/3' : '16/9'}
          className={row ? 'aspect-auto h-full min-h-32' : compact ? 'max-sm:aspect-auto max-sm:h-full' : undefined}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="text-lg font-extrabold leading-tight">
            <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
              {pro.name}
            </Link>
          </h3>
          <TrustBadge trust={trust} locale={locale} />
        </div>
        <p className="text-[15px] text-foreground/75">{meta}</p>
        <ProfessionalTrustSummary trust={trust} locale={locale} limit={2} />
        <p className="text-sm font-semibold text-foreground">{priceLabel(trust, locale)}</p>
        {layout !== 'shelf' ? (
          <span aria-hidden className={cn(ctaSecondary, 'mt-auto min-h-11 w-full text-[15px]', row && 'sm:w-auto sm:self-start')}>
            {translate(locale, 'visualProof.toProfile')}
          </span>
        ) : null}
      </div>
    </article>
  )
}
