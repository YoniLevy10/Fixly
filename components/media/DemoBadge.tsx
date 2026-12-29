import { translate } from '@/lib/i18n/translate'
import type { Locale } from '@/lib/i18n/types'
import { cn } from '@/lib/utils/cn'

export default function DemoBadge({
  locale = 'he',
  short = false,
  className,
}: {
  locale?: Locale
  short?: boolean
  className?: string
}) {
  return (
    <span
      data-testid="vp-demo-badge"
      className={cn(
        'inline-flex items-center rounded-md bg-[#0b1a30]/90 px-2 py-1 text-xs font-bold leading-none text-white',
        className,
      )}
    >
      {translate(locale, short ? 'visualProof.demoShort' : 'visualProof.demoBadge')}
    </span>
  )
}
