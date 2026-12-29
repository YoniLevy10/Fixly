import { CheckCircle2, Clock, ShieldCheck, Star } from 'lucide-react'
import { formatPrice } from '@/lib/i18n/format-locale'
import { translate } from '@/lib/i18n/translate'
import type { Locale } from '@/lib/i18n/types'
import type { TrustFact, TrustSummary } from '@/lib/visual-proof/trust'

const ICONS = { jobs: CheckCircle2, response: Clock, reviews: Star }

function factLabel(fact: TrustFact, locale: Locale): string {
  const t = (k: string, v: Record<string, string | number>) => translate(locale, `visualProof.${k}`, v)
  if (fact.kind === 'jobs') return t('jobs', { n: fact.value })
  if (fact.kind === 'response') {
    return fact.value < 60
      ? t('responseMin', { n: fact.value })
      : t('responseHours', { n: Math.round(fact.value / 60) })
  }
  return t('reviews', { rating: fact.value.toFixed(1), n: fact.count })
}

export function TrustBadge({ trust, locale }: { trust: TrustSummary; locale: Locale }) {
  if (trust.isSample) {
    return (
      <span className="inline-flex shrink-0 rounded-md bg-muted px-2 py-0.5 text-xs font-bold text-foreground/75">
        {translate(locale, 'visualProof.sampleProfile')}
      </span>
    )
  }
  if (!trust.verified) return null
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800">
      <ShieldCheck size={14} aria-hidden />
      {translate(locale, 'trust.verified')}
    </span>
  )
}

export function priceLabel(trust: TrustSummary, locale: Locale): string {
  return trust.price
    ? translate(locale, 'visualProof.fromPrice', { price: formatPrice(locale, trust.price) })
    : translate(locale, 'visualProof.quote')
}

export default function ProfessionalTrustSummary({
  trust,
  locale,
  limit,
}: {
  trust: TrustSummary
  locale: Locale
  limit?: number
}) {
  const facts = limit ? trust.facts.slice(0, limit) : trust.facts
  if (facts.length === 0) {
    return (
      <p data-testid="vp-trust-empty" className="text-sm text-muted-foreground">
        {translate(locale, 'visualProof.noTrust')}
      </p>
    )
  }
  return (
    <ul data-testid="vp-trust" className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm font-semibold text-foreground">
      {facts.map((fact) => {
        const Icon = ICONS[fact.kind]
        return (
          <li key={fact.kind} className="inline-flex items-center gap-1.5">
            <Icon size={16} className="shrink-0 text-primary" aria-hidden />
            {factLabel(fact, locale)}
          </li>
        )
      })}
    </ul>
  )
}
