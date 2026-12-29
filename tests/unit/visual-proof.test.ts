import { afterEach, beforeEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { featureFlags } from '../../lib/feature-flags'
import { he } from '../../lib/i18n/messages/he'
import { en } from '../../lib/i18n/messages/en'
import { buildDemoProfessionals } from '../../mock/demo-seed'
import { quickRequestHref } from '../../lib/visual-proof/access'
import { visualProofProps } from '../../lib/visual-proof/analytics'
import {
  getLandingShowcase,
  getPortfolio,
  getPortfolioPreview,
  getShowcaseCase,
} from '../../lib/visual-proof/demo-fixtures'
import {
  captionAt,
  isSafePublicMediaUrl,
  pickPreview,
  toPublicCase,
  toPublicMedia,
  toPublicPortfolio,
  type MediaRecord,
} from '../../lib/visual-proof/media'
import {
  buildTrustSummary,
  catalogForDisplay,
  categorySlugFor,
  parseCatalogSort,
  visibleProfessionals,
} from '../../lib/visual-proof/trust'
import type { Professional } from '../../types/professional'

const KEYS = ['NEXT_PUBLIC_FF_VISUAL_PROOF', 'NEXT_PUBLIC_FF_DEMO_DATA', 'NEXT_PUBLIC_FF_DEMO_KILL']
let saved: (string | undefined)[]
beforeEach(() => {
  saved = KEYS.map((k) => process.env[k])
  KEYS.forEach((k) => delete process.env[k])
})
afterEach(() => {
  KEYS.forEach((k, i) => {
    if (saved[i] === undefined) delete process.env[k]
    else process.env[k] = saved[i]
  })
})

const real: MediaRecord = {
  id: 'm1',
  scope: 'portfolio',
  origin: 'real',
  kind: 'image',
  status: 'approved',
  consentRecordedAt: '2026-12-01T00:00:00Z',
  src: 'https://cdn.example.com/a.webp',
  alt: 'a',
  width: 800,
  height: 600,
}
const clip: MediaRecord = { ...real, kind: 'video', src: 'https://cdn.example.com/a.mp4', posterSrc: real.src }
const kase = (id: string, media: MediaRecord) => ({ id, categorySlug: 'plumbing', title: 't', summary: 's', media })

const pro: Professional = {
  id: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
  name: 'Test',
  category: 'אינסטלציה',
  rating: 4.6,
  reviewCount: 8,
  startingPrice: 200,
  isAvailable: true,
  isApproved: true,
  isFeatured: false,
  isVerified: true,
  completedJobs: 12,
  avgResponseMinutes: 14,
  performanceScore: 80,
}

describe('visual proof flag', () => {
  it('is off unless explicitly enabled', () => {
    assert.equal(featureFlags.visualProof, false)
    process.env.NEXT_PUBLIC_FF_VISUAL_PROOF = 'true'
    assert.equal(featureFlags.visualProof, true)
  })
})

describe('media privacy mapping', () => {
  it('publishes approved, consented portfolio media without internals', () => {
    const out = toPublicMedia(real)!
    assert.equal(out.isDemo, false)
    assert.equal('consentRecordedAt' in out, false)
    assert.equal('status' in out, false)
  })
  it('blocks evidence, unapproved and unconsented media', () => {
    assert.equal(toPublicMedia({ ...real, scope: 'evidence' }), null)
    assert.equal(toPublicMedia({ ...real, consentRecordedAt: null }), null)
    for (const status of ['draft', 'pending', 'rejected', 'removed'] as const) {
      assert.equal(toPublicMedia({ ...real, status }), null)
    }
  })
  it('rejects signed and unsafe URLs', () => {
    for (const u of ['https://x.co/object/sign/a', 'https://x.co/a?token=1', 'http://x.co/a', '//x.co/a', '/../a', 'javascript:alert(1)']) {
      assert.equal(isSafePublicMediaUrl(u), false, u)
    }
    assert.equal(isSafePublicMediaUrl('/a.webp'), true)
  })
  it('never lets demo assets pass as real', () => {
    assert.equal(toPublicMedia({ ...real, src: '/visual-proof-demo/pipe-after.webp' }), null)
    assert.equal(toPublicMedia({ ...real, origin: 'demo' }, { allowDemo: true }), null)
  })
  it('requires a poster for video and both halves of a pair', () => {
    assert.equal(toPublicMedia({ ...clip, posterSrc: undefined }), null)
    assert.equal(toPublicCase({ id: 'c', categorySlug: 'ac', title: '', summary: '', before: real, after: { ...real, status: 'pending' } }), null)
  })
  it('caps portfolio size and videos, and picks one preview', () => {
    const list = toPublicPortfolio([
      ...[1, 2, 3].map((i) => kase(`v${i}`, clip)),
      ...[1, 2, 3, 4, 5, 6].map((i) => kase(`i${i}`, real)),
    ])
    assert.equal(list.length, 6)
    assert.equal(list.filter((c) => c.media?.kind === 'video').length, 2)
    assert.equal(pickPreview([]), null)
    assert.equal(pickPreview(list)?.kind, 'video')
  })
  it('finds the active caption', () => {
    assert.equal(captionAt([{ start: 0, end: 2, text: 'x' }], 1), 'x')
    assert.equal(captionAt([{ start: 0, end: 2, text: 'x' }], 2), '')
  })
})

describe('demo fixtures', () => {
  it('stay out of product screens when demo mode is off', () => {
    assert.deepEqual(getPortfolio('1', 'he'), [])
    assert.equal(getShowcaseCase('he'), null)
    assert.equal(getLandingShowcase().pair.isDemo, true)
  })
  it('match their category and point at files that exist', () => {
    process.env.NEXT_PUBLIC_FF_DEMO_DATA = 'true'
    let withMedia = 0
    for (const p of buildDemoProfessionals()) {
      const cases = getPortfolio(p.id, 'en')
      if (cases.length) withMedia++
      for (const c of cases) {
        assert.equal(c.categorySlug, categorySlugFor(p.category), p.id)
        for (const m of [c.before, c.after, c.media]) {
          for (const u of [m?.src, m?.posterSrc, m?.altSource?.src]) {
            if (u) assert.ok(existsSync(join(process.cwd(), 'public', u)), u)
          }
        }
      }
    }
    assert.ok(withMedia >= 5)
    assert.equal(getPortfolioPreview('3', 'he'), null)
  })
})

describe('trust summary', () => {
  it('shows real facts with a sufficient sample', () => {
    const s = buildTrustSummary(pro)
    assert.deepEqual(s.facts.map((f) => f.kind), ['jobs', 'response', 'reviews'])
    assert.equal(s.verified, true)
    assert.equal(s.price, 200)
  })
  it('hides thin samples, zero values and missing prices', () => {
    const s = buildTrustSummary({ ...pro, completedJobs: 4, reviewCount: 0, startingPrice: 0, isVerified: undefined })
    assert.deepEqual(s, { isSample: false, verified: false, facts: [], price: null })
  })
  it('strips claims from sample profiles and hides them outside demo', () => {
    const sample = { ...pro, id: '1' }
    const seed = { ...pro, id: '10000000-0000-4000-8000-000000000002' }
    assert.equal(buildTrustSummary(sample).facts.length, 0)
    assert.deepEqual(visibleProfessionals([sample, seed, pro]), [pro])
    process.env.NEXT_PUBLIC_FF_DEMO_DATA = 'true'
    assert.equal(buildTrustSummary(pro).verified, false)
    const ordered = catalogForDisplay([{ ...pro, id: '10', performanceScore: null }, { ...pro, id: '3', performanceScore: null }], 'performance')
    assert.deepEqual(ordered.map((p) => p.id), ['3', '10'])
  })
})

describe('catalog and links', () => {
  it('defaults to performance and keeps manual sorts', () => {
    assert.equal(parseCatalogSort(null), 'performance')
    assert.equal(parseCatalogSort('bogus'), 'performance')
    assert.equal(parseCatalogSort('price'), 'price')
  })
  it('builds existing request links', () => {
    assert.equal(quickRequestHref(), '/request/quick')
    assert.equal(quickRequestHref({ attach: true, category: 'ac' }), '/request/quick?category=ac&attach=1')
  })
  it('drops unknown categories from analytics', () => {
    assert.deepEqual(visualProofProps({ source: 'home', category: 'free text' }), { source: 'home', variant: 'visual_proof_v1' })
    assert.equal(visualProofProps({ source: 'home', category: 'ac', durationSeconds: 11 }).duration_bucket, '10-20')
  })
  it('has matching he/en keys', () => {
    assert.deepEqual(Object.keys(en.visualProof), Object.keys(he.visualProof))
  })
})
