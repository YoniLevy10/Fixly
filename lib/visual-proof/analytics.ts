import { track } from '@/lib/analytics/track'
import { CATEGORY_CATALOG } from '@/lib/categories/catalog'
import { durationBucket } from '@/lib/visual-proof/media'

export const VISUAL_PROOF_VARIANT = 'visual_proof_v1'

export type VisualProofSource = 'landing' | 'home' | 'catalog' | 'profile' | 'demo'
type Event =
  | 'media_preview_view'
  | 'portfolio_video_start'
  | 'portfolio_video_complete'
  | 'portfolio_case_open'
  | 'service_cta_click'

type Props = {
  source: VisualProofSource
  kind?: 'image' | 'video' | 'before_after'
  category?: string
  durationSeconds?: number
  action?: 'request' | 'attach' | 'chat' | 'waitlist' | 'tracking' | 'demo'
}

/** Fixed enum-like params only: no free text, ids or URLs. */
export function visualProofProps(p: Props): Record<string, string> {
  const out: Record<string, string> = { source: p.source, variant: VISUAL_PROOF_VARIANT }
  if (p.kind) out.media_kind = p.kind
  if (p.category && Object.prototype.hasOwnProperty.call(CATEGORY_CATALOG, p.category)) out.category = p.category
  if (p.durationSeconds) out.duration_bucket = durationBucket(p.durationSeconds)
  if (p.action) out.action = p.action
  return out
}

export function trackVisualProof(event: Event, props: Props) {
  track(event, visualProofProps(props))
}
