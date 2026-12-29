'use client'

import Link from 'next/link'
import { MapPin, MessageCircle } from 'lucide-react'
import { ctaPrimary, ctaSecondary, panel } from '@/components/media/styles'
import ProfessionalPortfolio, { CaseMedia } from '@/components/professionals/ProfessionalPortfolio'
import ProfessionalTrustSummary, {
  TrustBadge,
  priceLabel,
} from '@/components/professionals/ProfessionalTrustSummary'
import { proCategoryLabel } from '@/components/professionals/VisualProCard'
import ReviewsList from '@/components/reviews/ReviewsList'
import MidragVerifiedBadge from '@/components/shared/MidragVerifiedBadge'
import { isDemoDataMode } from '@/lib/data/demo-mode'
import { formatPrice } from '@/lib/i18n/format-locale'
import { useLocale } from '@/lib/i18n/locale-provider'
import { routes } from '@/lib/routes'
import { cn } from '@/lib/utils/cn'
import { OPEN_ACCESS, type VisualProofAccess } from '@/lib/visual-proof/access'
import { trackVisualProof } from '@/lib/visual-proof/analytics'
import { getPortfolio } from '@/lib/visual-proof/demo-fixtures'
import { buildTrustSummary, categorySlugFor } from '@/lib/visual-proof/trust'
import type { Professional } from '@/types/professional'

export default function VisualProfileView({
  pro,
  access = OPEN_ACCESS,
}: {
  pro: Professional
  access?: VisualProofAccess
}) {
  const { locale, t: tr } = useLocale()
  const t = (k: string) => tr(`visualProof.${k}`)
  const trust = buildTrustSummary(pro)

  if (trust.isSample && !isDemoDataMode()) {
    return (
      <div data-testid="vp-profile-unavailable" className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold">{t('sampleHidden')}</h1>
        <p className="mt-2 text-base text-foreground/75">{t('sampleHiddenBody')}</p>
        <Link href={routes.home} className={`${ctaSecondary} mt-6`}>{t('backHome')}</Link>
      </div>
    )
  }

  const [lead, ...rest] = getPortfolio(pro.id, locale)
  const category = categorySlugFor(pro.category)
  const closed = access.state === 'closed'
  const areas = Array.from(new Set([pro.location, ...(pro.serviceAreas ?? [])].filter(Boolean)))
  const click = (action: 'request' | 'chat' | 'waitlist') =>
    trackVisualProof('service_cta_click', { source: 'profile', category, action })

  return (
    <div data-testid="vp-profile" className="mx-auto max-w-5xl px-4 pb-28 pt-4 lg:px-8 lg:pb-12">
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-10">
        <div className="min-w-0 space-y-8">
          <header className="space-y-5">
            {lead ? (
              <figure>
                <CaseMedia item={lead} locale={locale} source="profile" priority frameClassName={lead.before ? 'lg:aspect-[5/4]' : 'aspect-video'} />
                <figcaption className="mt-2 text-[15px] text-foreground/75">
                  <span className="font-bold text-foreground">{lead.title}</span> · {lead.summary}
                </figcaption>
              </figure>
            ) : (
              <div data-testid="vp-media-fallback" className="flex items-center gap-4 rounded-[var(--radius-lg)] bg-muted p-5">
                {pro.avatarUrl && !trust.isSample ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={pro.avatarUrl} alt="" className="h-16 w-16 rounded-full object-cover" />
                ) : (
                  <span aria-hidden className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-card text-2xl font-extrabold text-primary">
                    {pro.name.charAt(0)}
                  </span>
                )}
                <p className="text-[15px] font-medium text-foreground/75">{t('noMedia')}</p>
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[28px] font-extrabold leading-tight lg:text-4xl">{pro.name}</h1>
                <TrustBadge trust={trust} locale={locale} />
                {!trust.isSample && pro.midragVerified ? (
                  <MidragVerifiedBadge rating={pro.midragRating} reviewsCount={pro.midragReviewsCount} />
                ) : null}
              </div>
              <p className="mt-1.5 text-base font-semibold text-foreground/80">
                {proCategoryLabel(pro, locale)}
                {!trust.isSample ? (
                  <span className={cn('ms-3 text-sm', pro.isAvailable ? 'text-emerald-800' : 'text-muted-foreground')}>
                    {tr(pro.isAvailable ? 'common.available' : 'common.unavailable')}
                  </span>
                ) : null}
              </p>
              {areas.length ? (
                <p className="mt-1.5 flex items-start gap-1.5 text-[15px] text-foreground/75">
                  <MapPin size={17} className="mt-0.5 shrink-0" aria-label={t('areas')} />
                  {areas.join(', ')}
                </p>
              ) : null}
            </div>
          </header>

          <ProfessionalPortfolio cases={rest} locale={locale} />

          <section aria-labelledby="vp-trust-title">
            <h2 id="vp-trust-title" className="mb-2 text-xl font-extrabold">{t('trustTitle')}</h2>
            <ProfessionalTrustSummary trust={trust} locale={locale} />
          </section>

          {pro.services?.length ? (
            <section aria-labelledby="vp-services">
              <h2 id="vp-services" className="mb-2 text-xl font-extrabold">
                {trust.isSample ? t('services') : tr('professionals.servicesAndPrices')}
              </h2>
              <ul className="divide-y divide-border">
                {pro.services.map((s) => (
                  <li key={s.name} className="flex justify-between gap-4 py-3 text-[15px]">
                    <span>{s.name}</span>
                    {!trust.isSample && s.price > 0 ? (
                      <span className="font-bold">{formatPrice(locale, s.price)}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {trust.isSample ? (
            <p className="rounded-[var(--radius-md)] bg-muted p-4 text-[15px] text-foreground/80">{t('sampleNotice')}</p>
          ) : (
            <>
              {pro.description || pro.availableHours ? (
                <section aria-labelledby="vp-about">
                  <h2 id="vp-about" className="mb-2 text-xl font-extrabold">{t('about')}</h2>
                  {pro.description ? <p className="text-[15px] leading-relaxed text-foreground/80">{pro.description}</p> : null}
                  {pro.availableHours ? (
                    <p className="mt-2 text-[15px] text-foreground/80">{t('hours')}: {pro.availableHours}</p>
                  ) : null}
                </section>
              ) : null}
              <section aria-labelledby="vp-reviews">
                <h2 id="vp-reviews" className="mb-2 text-xl font-extrabold">{tr('common.reviews')}</h2>
                <ReviewsList professionalId={pro.id} />
              </section>
            </>
          )}
        </div>

        <aside
          data-testid="vp-profile-cta"
          className={cn(
            panel,
            'fixed inset-x-3 bottom-[calc(6.5rem+env(safe-area-inset-bottom,0px))] z-40 mx-auto max-w-lg p-2.5 shadow-xl lg:sticky lg:inset-auto lg:top-[calc(var(--fixly-demo-banner-h,0px)+5.5rem)] lg:max-w-none lg:p-5 lg:shadow-md',
          )}
        >
          <p className="mb-4 hidden text-lg font-extrabold lg:block">{priceLabel(trust, locale)}</p>
          {closed ? (
            <>
              <p className="px-1 pb-2 text-sm font-semibold lg:px-0">{t('closedTitle')}</p>
              <Link href={access.waitlistPath} onClick={() => click('waitlist')} className={`${ctaPrimary} w-full`}>
                {t('closedCta')}
              </Link>
            </>
          ) : (
            <div className="flex gap-2 lg:flex-col">
              <Link
                href={`${routes.newRequest}?professional=${pro.id}`}
                onClick={() => click('request')}
                className={`${ctaPrimary} flex-1 lg:flex-none`}
              >
                {t('requestService')}
              </Link>
              <Link href={routes.chat(pro.id)} onClick={() => click('chat')} className={ctaSecondary}>
                <MessageCircle size={18} aria-hidden />
                {t('chat')}
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
