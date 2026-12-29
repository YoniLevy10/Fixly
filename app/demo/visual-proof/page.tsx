import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import VisualProofDemo from '@/components/demo/VisualProofDemo'
import { isDemoDataMode } from '@/lib/data/demo-mode'
import { featureFlags } from '@/lib/feature-flags'

export const metadata: Metadata = {
  title: 'Fixly — הדגמה',
  robots: { index: false, follow: false },
}

export default function VisualProofDemoPage() {
  if (!featureFlags.visualProof || !isDemoDataMode()) notFound()
  return <VisualProofDemo />
}
