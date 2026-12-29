import { assertConsumerRegionOpen, listLaunchRegions } from '@/lib/regions/consumer-access'
import type { VisualProofAccess } from '@/lib/visual-proof/access'

/** Home: the visitor's city is unknown, so any open region keeps the flow reachable. */
export async function resolveHomeAccess(): Promise<VisualProofAccess> {
  const gate = await assertConsumerRegionOpen('')
  if (gate.allowed) {
    return { state: 'open', isDemo: gate.status === 'demo', waitlistPath: '/waitlist' }
  }
  const regions = await listLaunchRegions().catch(() => [])
  return {
    state: regions.some((r) => r.status === 'open') ? 'partial' : 'closed',
    isDemo: false,
    waitlistPath: gate.waitlistPath,
  }
}

export async function resolveProfileAccess(city: string | undefined): Promise<VisualProofAccess> {
  if (!city?.trim()) return resolveHomeAccess()
  const gate = await assertConsumerRegionOpen(city)
  return gate.allowed
    ? { state: 'open', isDemo: gate.status === 'demo', waitlistPath: '/waitlist' }
    : { state: 'closed', isDemo: false, waitlistPath: gate.waitlistPath }
}
