import { routes } from '@/lib/routes'

/** UI hint only. POST /api/requests remains the authority. */
export type VisualProofAccess = {
  state: 'open' | 'partial' | 'closed'
  isDemo: boolean
  waitlistPath: string
}

export const OPEN_ACCESS: VisualProofAccess = {
  state: 'open',
  isDemo: false,
  waitlistPath: routes.waitlist,
}

export function quickRequestHref(opts: { attach?: boolean; category?: string } = {}): string {
  const params = new URLSearchParams()
  if (opts.category) params.set('category', opts.category)
  if (opts.attach) params.set('attach', '1')
  const qs = params.toString()
  return qs ? `${routes.quickRequest}?${qs}` : routes.quickRequest
}

export const ACTIVE_STATUSES = ['pending', 'accepted', 'on_the_way', 'in_progress']
