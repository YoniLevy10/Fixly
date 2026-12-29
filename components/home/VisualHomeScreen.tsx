'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { Camera, ChevronLeft, MapPin, Search, UserRound } from 'lucide-react'
import { FixlyMark } from '@/components/brand/FixlyMark'
import FeaturedProCard from '@/components/home/FeaturedProCard'
import LanguageToggle from '@/components/i18n/LanguageToggle'
import { ctaPrimary, ctaQuiet, ctaSecondary, panel } from '@/components/media/styles'
import { CaseMedia } from '@/components/professionals/ProfessionalPortfolio'
import RequestStatusBadge from '@/components/shared/RequestStatusBadge'
import { GUEST_USER_ID } from '@/lib/auth/constants'
import { useAuth } from '@/lib/auth/auth-provider'
import { isDemoDataMode } from '@/lib/data/demo-mode'
import { featureFlags } from '@/lib/feature-flags'
import { getCategoryLabel } from '@/lib/i18n/category-label'
import { useLocale } from '@/lib/i18n/locale-provider'
import { routes } from '@/lib/routes'
import { jerusalemPriorityLinks } from '@/lib/seo/jerusalem-copy'
import { SEO_CATEGORIES } from '@/lib/seo/marketplace-pages'
import { resolveInternalLinkCitySlug } from '@/lib/seo/resolve-location'
import { cn } from '@/lib/utils/cn'
import { ACTIVE_STATUSES, OPEN_ACCESS, quickRequestHref, type VisualProofAccess } from '@/lib/visual-proof/access'
import { trackVisualProof } from '@/lib/visual-proof/analytics'
import { getShowcaseCase } from '@/lib/visual-proof/demo-fixtures'
import { visibleProfessionals } from '@/lib/visual-proof/trust'
import type { MockRequest } from '@/mock/requests'
import { useRequestsListRealtime } from '@/shared/hooks/use-request-realtime'
import type { Professional } from '@/types/professional'

type Category = { slug: string; name: string; icon: string }

const Forward = () => <ChevronLeft size={18} className="shrink-0 ltr:rotate-180" aria-hidden />

export default function VisualHomeScreen({ access = OPEN_ACCESS }: { access?: VisualProofAccess }) {
  const { user } = useAuth()
  const { locale, t: tr } = useLocale()
  const t = (k: string) => tr(`visualProof.${k}`)
  const router = useRouter()
  const demo = isDemoDataMode()
  const closed = access.state === 'closed'
  const canRequest = !closed && featureFlags.quickRequest

  const [query, setQuery] = useState('')
  const [categories, setCategories] = useState<Category[] | null>(null)
  const [catError, setCatError] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [pros, setPros] = useState<Professional[]>([])
  const [active, setActive] = useState<MockRequest | null>(null)

  const loadCategories = useCallback(() => {
    setCatError(false)
    fetch('/api/categories')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('categories'))))
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('categories')
        setCategories(data.map((c) => ({ slug: c.slug, name: c.nameHe || c.name, icon: c.icon })))
      })
      .catch(() => setCatError(true))
  }, [])

  useEffect(loadCategories, [loadCategories])

  useEffect(() => {
    if (closed) return
    // Featured can be empty for real supply; fall back to the top of the catalog.
    const get = (qs: string) =>
      fetch(`/api/professionals?${qs}`)
        .then((r) => r.json())
        .then((d) => visibleProfessionals(Array.isArray(d) ? d : []))
    get('featured=true')
      .then((list) => (list.length ? list : get('sortBy=performance')))
      .then((list) => setPros(list.slice(0, 6)))
      .catch(() => setPros([]))
  }, [closed])

  const hasSession = demo || (user.id !== GUEST_USER_ID && user.role === 'customer')
  const loadActive = useCallback(() => {
    if (!hasSession) return
    fetch('/api/requests?scope=mine&limit=20&offset=0')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list: MockRequest[] = Array.isArray(d) ? d : (d?.items ?? [])
        const open = list.filter((r) => ACTIVE_STATUSES.includes(r.status))
        setActive(open.find((r) => r.status !== 'pending') ?? open[0] ?? null)
      })
      .catch(() => {})
  }, [hasSession])
  useEffect(loadActive, [loadActive])
  useRequestsListRealtime(loadActive, { customerId: user.id, enabled: hasSession && !demo })

  const citySlug = resolveInternalLinkCitySlug(user.location, { isAnonymous: user.isAnonymous })
  const categoryHref = (slug: string) =>
    canRequest
      ? quickRequestHref({ category: slug })
      : SEO_CATEGORIES.some((c) => c.slug === slug)
        ? routes.services(citySlug, slug)
        : `${routes.professionals}?category=${slug}`

  const showcase = getShowcaseCase(locale)
  const regionLabel = t(
    access.isDemo ? 'regionDemo' : closed ? 'regionClosed' : access.state === 'partial' ? 'regionPartial' : 'regionOpen',
  )
  const region = (
    <span data-testid="vp-region" className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm font-semibold text-foreground">
      <MapPin size={15} className="shrink-0 text-primary" aria-hidden />
      <span className="truncate">
        {access.isDemo && user.location ? `${user.location} · ` : ''}
        {regionLabel}
      </span>
    </span>
  )

  return (
    <div data-testid="vp-home" className="px-4 pb-10 pt-3 lg:px-6 lg:pt-8">
      <header className="mb-4 flex items-center justify-between gap-2 lg:hidden">
        <Link href={routes.home} aria-label="Fixly" className="flex h-11 w-11 shrink-0 items-center justify-center">
          <FixlyMark size={36} className="rounded-xl" alt="" />
        </Link>
        {region}
        <div className="flex shrink-0 items-center">
          <LanguageToggle className="h-11 min-w-11 border-0 bg-transparent" />
          <Link href={routes.profile} aria-label={t('profileLink')} className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <UserRound size={20} aria-hidden />
          </Link>
        </div>
      </header>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-10">
        <div className="min-w-0 space-y-5 lg:space-y-7">
          <section data-testid="home-hero">
            <div className="mb-4 hidden lg:block">{region}</div>
            <h1 className="text-[30px] font-extrabold leading-tight tracking-tight lg:text-[44px]">{t('homeTitle')}</h1>
            <form
              role="search"
              className="relative mt-4"
              onSubmit={(e) => {
                e.preventDefault()
                const q = query.trim()
                router.push(q ? `${routes.professionals}?q=${encodeURIComponent(q)}` : routes.professionals)
              }}
            >
              <Search size={20} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={t('searchLabel')}
                placeholder={t('searchPlaceholder')}
                className="h-14 w-full rounded-2xl border border-foreground/15 bg-card pe-4 ps-12 text-base shadow-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </form>

            {closed ? (
              <div data-testid="vp-closed" className="mt-4 rounded-[var(--radius-lg)] bg-primary p-5 text-primary-foreground">
                <h2 className="text-lg font-extrabold text-primary-foreground">{t('closedTitle')}</h2>
                <p className="mt-1.5 text-[15px] leading-relaxed text-primary-foreground/90">{t('closedBody')}</p>
                <Link
                  href={access.waitlistPath}
                  onClick={() => trackVisualProof('service_cta_click', { source: 'home', action: 'waitlist' })}
                  className={`${ctaPrimary} mt-4 w-full sm:w-auto`}
                >
                  {t('closedCta')}
                </Link>
              </div>
            ) : canRequest ? (
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  href={quickRequestHref()}
                  onClick={() => trackVisualProof('service_cta_click', { source: 'home', action: 'request' })}
                  className={`${ctaPrimary} min-h-[52px] flex-[1.4] px-4`}
                >
                  {t('openRequest')}
                </Link>
                <Link
                  href={quickRequestHref({ attach: true })}
                  onClick={() => trackVisualProof('service_cta_click', { source: 'home', action: 'attach' })}
                  className={`${ctaSecondary} min-h-[52px] flex-1 px-4`}
                >
                  <Camera size={19} aria-hidden />
                  {t('attachPhoto')}
                </Link>
              </div>
            ) : null}
          </section>

          <section aria-labelledby="vp-cats">
            <div className="flex items-center justify-between gap-2">
              <h2 id="vp-cats" className="text-lg font-extrabold">{t('categories')}</h2>
              {categories && categories.length > 6 ? (
                <button type="button" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)} className={ctaQuiet}>
                  {t(showAll ? 'fewerCategories' : 'allCategories')}
                </button>
              ) : null}
            </div>
            {catError ? (
              <p role="alert" className="flex flex-wrap items-center gap-3 text-[15px]">
                {t('categoriesError')}
                <button type="button" onClick={loadCategories} className={ctaQuiet}>{t('retry')}</button>
              </p>
            ) : (
              <ul className={cn('-mx-4 mt-1 flex min-h-12 gap-2 px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0', showAll ? 'flex-wrap' : 'scrollbar-hide overflow-x-auto')}>
                {categories === null
                  ? [0, 1, 2].map((i) => <li key={i} aria-hidden className="h-11 w-28 shrink-0 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />)
                  : (showAll ? categories : categories.slice(0, 6)).map((c) => (
                      <li key={c.slug} className="shrink-0">
                        <Link href={categoryHref(c.slug)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-card px-4 text-[15px] font-semibold shadow-sm ring-1 ring-border hover:ring-primary/40">
                          <span aria-hidden>{c.icon}</span>
                          {getCategoryLabel(locale, c.slug, c.name)}
                        </Link>
                      </li>
                    ))}
              </ul>
            )}
          </section>

          {active ? (
            <section aria-labelledby="vp-active" data-testid="vp-active-job">
              <div className="flex items-center justify-between gap-2">
                <h2 id="vp-active" className="text-lg font-extrabold">{t('myJob')}</h2>
                <Link href={routes.myRequests} className={ctaQuiet}>{t('allRequests')}</Link>
              </div>
              <Link
                href={routes.tracking(active.id)}
                onClick={() => trackVisualProof('service_cta_click', { source: 'home', action: 'tracking' })}
                className={`${panel} mt-1 flex items-center justify-between gap-3 p-4`}
              >
                <span className="min-w-0 space-y-2">
                  <RequestStatusBadge status={active.status} size="sm" />
                  <span className="block truncate text-base font-bold">{active.title || active.description}</span>
                </span>
                <span className="inline-flex shrink-0 items-center text-[15px] font-bold text-primary">
                  {t('track')}
                  <Forward />
                </span>
              </Link>
            </section>
          ) : null}
        </div>

        <div className="mt-6 min-w-0 lg:mt-0">
          {showcase ? (
            <section aria-labelledby="vp-showcase" className={`${panel} p-4 lg:p-6`}>
              <h2 id="vp-showcase" className="mb-3 text-lg font-extrabold lg:text-xl">{t('documented')}</h2>
              <CaseMedia item={showcase} locale={locale} source="home" priority frameClassName="lg:aspect-[4/5]" />
              <p className="mt-3 text-[15px] text-foreground/80">
                <span className="font-bold text-foreground">{showcase.title}</span> · {showcase.summary}
              </p>
              <Link
                href="/demo/visual-proof"
                onClick={() => trackVisualProof('service_cta_click', { source: 'home', action: 'demo' })}
                className={`${ctaQuiet} mt-1`}
              >
                {t('seeDemo')}
                <Forward />
              </Link>
            </section>
          ) : (
            <section aria-labelledby="vp-how" data-testid="vp-how" className={`${panel} p-5 lg:p-7`}>
              <h2 id="vp-how" className="mb-5 text-lg font-extrabold lg:text-xl">{t('howTitle')}</h2>
              <ol className="space-y-5">
                {[1, 2, 3].map((n) => (
                  <li key={n} className="flex gap-4">
                    <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-extrabold text-primary-foreground">{n}</span>
                    <div>
                      <p className="text-base font-bold">{t(`how${n}`)}</p>
                      <p className="text-[15px] text-foreground/75">{t(`how${n}b`)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      </div>

      {pros.length > 0 ? (
        <section aria-labelledby="vp-pros" className="mt-10">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3">
            <h2 id="vp-pros" className="text-lg font-extrabold lg:text-xl">{t('pros')}</h2>
            <Link href={routes.professionals} className={ctaQuiet}>{t('allPros')}<Forward /></Link>
          </div>
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 scrollbar-hide lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-4 lg:px-0">
            {pros.map((pro) => <FeaturedProCard key={pro.id} professional={pro} />)}
          </div>
        </section>
      ) : null}

      <nav aria-label={t('moreLinks')} className="mt-10 border-t border-border pt-5">
        {!closed ? (
          <Link
            data-testid="home-waitlist-cta"
            href={`${routes.waitlist}?utm_source=fixly&utm_medium=organic&utm_campaign=home_cta`}
            className={ctaQuiet}
          >
            {t('proJoin')}
          </Link>
        ) : null}
        <ul data-testid="home-jerusalem-seo-links" className="flex flex-wrap gap-x-5 text-sm text-foreground/75">
          {[
            ...jerusalemPriorityLinks(),
            { path: '/locations', label: t('byCity') },
            { path: '/for-professionals', label: t('forPros') },
            { path: '/professionals/plumbing', label: 'אינסטלטור' },
            { path: '/professionals/electricity', label: 'חשמלאי' },
          ].map((l) => (
            <li key={l.path}>
              <Link href={l.path} className="inline-flex min-h-11 items-center hover:underline">{l.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
