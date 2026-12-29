import { CATEGORY_CATALOG } from '@/lib/categories/catalog'
import { isDemoDataMode } from '@/lib/data/demo-mode'
import { isSeedDemoProfessionalId } from '@/lib/data/seed-professionals'
import type { Professional } from '@/types/professional'

/** Same sample size at which performance-score stops discounting cold start. */
export const MIN_TRUST_SAMPLE = 5

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Mock catalog ids are numeric; Supabase seed rows use a reserved prefix. */
export function isSampleProfessional(id: string): boolean {
  return isDemoDataMode() || !UUID.test(id) || isSeedDemoProfessionalId(id)
}

/** Outside demo mode, sample profiles are not presented as real supply. */
export function visibleProfessionals(list: Professional[]): Professional[] {
  return isDemoDataMode() ? list : list.filter((p) => !isSampleProfessional(p.id))
}

/**
 * Sample profiles carry no performance data (the mock sorter falls back to
 * invented stars), so the default order in demo mode is the catalog order.
 */
export function catalogForDisplay(list: Professional[], sort: string): Professional[] {
  const visible = visibleProfessionals(list)
  if (!isDemoDataMode() || sort !== 'performance') return visible
  return [...visible].sort(
    (a, b) =>
      (b.performanceScore ?? 50) - (a.performanceScore ?? 50) ||
      a.id.localeCompare(b.id, 'en', { numeric: true }),
  )
}

export type TrustFact =
  | { kind: 'jobs'; value: number }
  | { kind: 'response'; value: number }
  | { kind: 'reviews'; value: number; count: number }

export type TrustSummary = {
  isSample: boolean
  verified: boolean
  facts: TrustFact[]
  price: number | null
}

export function buildTrustSummary(pro: Professional): TrustSummary {
  if (isSampleProfessional(pro.id)) {
    return { isSample: true, verified: false, facts: [], price: null }
  }
  const facts: TrustFact[] = []
  const jobs = Number(pro.completedJobs) || 0
  if (jobs >= MIN_TRUST_SAMPLE) {
    facts.push({ kind: 'jobs', value: jobs })
    const response = Number(pro.avgResponseMinutes) || 0
    if (response > 0) facts.push({ kind: 'response', value: Math.round(response) })
  }
  const reviews = Number(pro.reviewCount) || 0
  const rating = Number(pro.rating) || 0
  if (reviews > 0 && rating > 0 && rating <= 5) {
    facts.push({ kind: 'reviews', value: rating, count: reviews })
  }
  const price = Number(pro.startingPrice) || 0
  return {
    isSample: false,
    verified: pro.isVerified === true,
    facts,
    price: price > 0 ? price : null,
  }
}

export type CatalogSort = 'performance' | 'rating' | 'price' | 'jobs'
export const CATALOG_SORTS: CatalogSort[] = ['performance', 'rating', 'price', 'jobs']

export function parseCatalogSort(raw: string | null | undefined): CatalogSort {
  return CATALOG_SORTS.includes(raw as CatalogSort) ? (raw as CatalogSort) : 'performance'
}

export function categorySlugFor(label: string | undefined): string | undefined {
  const value = label?.trim().toLowerCase()
  if (!value) return undefined
  if (CATEGORY_CATALOG[value]) return value
  return Object.entries(CATEGORY_CATALOG).find(
    ([, c]) => c.nameHe === value || c.nameEn.toLowerCase() === value,
  )?.[0]
}
