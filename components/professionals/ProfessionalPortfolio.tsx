'use client'

import { useState } from 'react'
import AccessibleVideo from '@/components/media/AccessibleVideo'
import BeforeAfter, { ZoomableImage } from '@/components/media/BeforeAfter'
import { ctaSecondary } from '@/components/media/styles'
import { translate } from '@/lib/i18n/translate'
import type { Locale } from '@/lib/i18n/types'
import type { VisualProofSource } from '@/lib/visual-proof/analytics'
import type { PortfolioCase } from '@/lib/visual-proof/media'

const PAGE = 3

export function CaseMedia({
  item,
  locale,
  source,
  priority,
  frameClassName,
}: {
  item: PortfolioCase
  locale: Locale
  source: VisualProofSource
  priority?: boolean
  frameClassName?: string
}) {
  const common = { locale, source, category: item.categorySlug }
  if (item.before && item.after) {
    return <BeforeAfter before={item.before} after={item.after} priority={priority} frameClassName={frameClassName} {...common} />
  }
  if (!item.media) return null
  return item.media.kind === 'video' ? (
    <AccessibleVideo media={item.media} {...common} />
  ) : (
    <ZoomableImage media={item.media} priority={priority} frameClassName={frameClassName} {...common} />
  )
}

export default function ProfessionalPortfolio({
  cases,
  locale,
}: {
  cases: PortfolioCase[]
  locale: Locale
}) {
  const [shown, setShown] = useState(PAGE)
  if (cases.length === 0) return null
  return (
    <section aria-labelledby="vp-portfolio" data-testid="vp-portfolio">
      <h2 id="vp-portfolio" className="mb-4 text-xl font-extrabold">
        {translate(locale, 'visualProof.portfolio')}
      </h2>
      <ul className="grid gap-8 sm:grid-cols-2 sm:gap-5">
        {cases.slice(0, shown).map((item) => (
          <li key={item.id}>
            <CaseMedia item={item} locale={locale} source="profile" frameClassName={item.before ? 'sm:aspect-[2/3]' : undefined} />
            <h3 className="mt-3 text-lg font-extrabold">{item.title}</h3>
            <p className="mt-1 text-[15px] leading-relaxed text-foreground/75">{item.summary}</p>
          </li>
        ))}
      </ul>
      {shown < cases.length ? (
        <button type="button" className={`${ctaSecondary} mt-5`} onClick={() => setShown((n) => n + PAGE)}>
          {translate(locale, 'visualProof.showMore')}
        </button>
      ) : null}
    </section>
  )
}
