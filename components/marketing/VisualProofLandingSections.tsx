'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, Camera, Check, Inbox } from 'lucide-react'
import AccessibleVideo from '@/components/media/AccessibleVideo'
import BeforeAfter from '@/components/media/BeforeAfter'
import DemoBadge from '@/components/media/DemoBadge'
import MediaImage from '@/components/media/MediaImage'
import { panel } from '@/components/media/styles'
import { prelaunchCopy as copy } from '@/lib/marketing/prelaunch-copy'
import { cn } from '@/lib/utils/cn'
import { getLandingShowcase } from '@/lib/visual-proof/demo-fixtures'

const showcase = getLandingShowcase()

export function VisualProofHeroCopy({ onCta }: { onCta: () => void }) {
  return (
    <div data-testid="vp-landing-hero">
      <h1 className="text-balance text-[clamp(1.8rem,7.6vw,3rem)] font-extrabold leading-[1.1] text-foreground">
        <span className="block">מתקלה לתוצאה.</span>
        <span className="mt-1 block text-primary">בלי לרדוף אחרי בעלי מקצוע.</span>
      </h1>
      <p className="mt-3 max-w-lg text-base font-medium leading-7 text-foreground/80 sm:text-lg">
        Fixly מתאימה לכל תקלת תחזוקה בעל מקצוע לפי תחום, אזור וביצועים, ומלווה את העבודה עד הסוף.
      </p>
      <p className="mt-2 max-w-lg text-sm font-bold leading-6 text-foreground">{copy.expectation}</p>
      <div className="mt-5 hidden sm:block">
        <a href="#waitlist" onClick={onCta} className="prelaunch-cta prelaunch-cta-primary inline-flex text-base">
          הצטרפות לרשת
          <ArrowLeft className="h-4 w-4" aria-hidden />
        </a>
      </div>
    </div>
  )
}

export function VisualProofHeroVisual() {
  const [tab, setTab] = useState<'pair' | 'video'>('pair')
  const { pair, clip } = showcase
  return (
    <figure data-testid="vp-landing-visual" className={`${panel} min-w-0 p-3 sm:p-4`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-base font-extrabold">{pair.title}</p>
        <div role="group" aria-label="סוג ההדגמה" className="flex rounded-xl bg-muted p-0.5">
          {([['pair', 'לפני ואחרי'], ['video', 'סרטון']] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={tab === key}
              onClick={() => setTab(key)}
              className={cn('min-h-11 rounded-[10px] px-3 text-sm font-bold', tab === key ? 'bg-primary text-primary-foreground' : 'text-foreground/80')}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {tab === 'pair' ? (
        <BeforeAfter before={pair.before!} after={pair.after!} locale="he" source="landing" category="plumbing" priority />
      ) : (
        <AccessibleVideo media={clip.media!} locale="he" source="landing" category="plumbing" />
      )}
      <figcaption className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold text-foreground/80">
        <span>התאמה לדוגמה:</span>
        {['אינסטלציה', 'באזור', 'זמין'].map((c) => (
          <span key={c} className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1">
            <Check size={14} className="text-primary" aria-hidden />
            {c}
          </span>
        ))}
      </figcaption>
    </figure>
  )
}

const STEPS = [
  { title: 'מקבלים עבודה שמתאימה לכם', text: 'פנייה לפי התחום והאזור שלכם, עם תיאור ותמונה כשיש.' },
  { title: 'מעדכנים תוך כדי עבודה', text: 'אישור, יציאה לדרך ותחילת עבודה. הלקוח רואה הכול בלי להתקשר.' },
  { title: 'סוגרים את העבודה', text: 'הלקוח רואה שהעבודה הושלמה. כך נרצה שתיראה גם התוצאה.' },
]

export function VisualProofSteps({ onCta }: { onCta: () => void }) {
  const { pair } = showcase
  return (
    <section
      id="how"
      className="mx-auto scroll-mt-20"
      style={{ maxWidth: 'var(--prelaunch-max)', paddingInline: 'var(--prelaunch-gutter)', paddingBlock: 'clamp(2rem, 5vw, 4rem)' }}
    >
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h2 className="text-[clamp(1.6rem,3.5vw,2.25rem)] font-extrabold">כך תיראה עבודה ב-Fixly</h2>
        <DemoBadge />
      </div>
      <ol className="grid gap-6 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <li key={step.title}>
            <div aria-hidden className="relative mb-4 aspect-[16/10] overflow-hidden rounded-[var(--radius-lg)] bg-primary">
              {i === 0 ? (
                <>
                  <MediaImage src={pair.before!.src} alt="" sizes="360px" errorLabel="" />
                  <span className="absolute inset-x-3 bottom-3 flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-sm font-bold shadow-lg">
                    <Inbox size={18} className="text-primary" />
                    פנייה חדשה · אינסטלציה
                  </span>
                </>
              ) : i === 1 ? (
                <ul className="absolute inset-0 flex flex-col justify-center gap-3 px-8 text-base font-bold text-white">
                  {['אושר', 'בדרך', 'בתהליך'].map((s, j) => (
                    <li key={s} className={cn('flex items-center gap-3', j === 2 && 'text-white/70')}>
                      <span className={cn('flex h-7 w-7 items-center justify-center rounded-full', j < 2 ? 'bg-secondary text-secondary-foreground' : 'border-2 border-white/60')}>
                        {j < 2 ? <Check size={16} /> : null}
                      </span>
                      {s}
                    </li>
                  ))}
                </ul>
              ) : (
                <>
                  <MediaImage src={pair.after!.src} alt="" sizes="360px" errorLabel="" />
                  <span className="absolute bottom-3 start-3 flex items-center gap-2 rounded-xl bg-secondary px-3 py-2 text-sm font-extrabold text-secondary-foreground">
                    <Camera size={16} />
                    אחרי
                  </span>
                </>
              )}
            </div>
            <h3 className="text-lg font-extrabold">{i + 1}. {step.title}</h3>
            <p className="mt-1 text-[15px] leading-6 text-foreground/75">{step.text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <a href="#waitlist" onClick={onCta} className="prelaunch-cta prelaunch-cta-primary inline-flex text-base">
          הצטרפות לרשת
          <ArrowLeft className="h-4 w-4" aria-hidden />
        </a>
        <p className="text-[15px] font-medium text-foreground/75">
          מחפשים בעל מקצוע?{' '}
          <Link href="/professionals" className="inline-flex min-h-11 items-center font-bold text-primary underline underline-offset-2">
            בחרו מקצוע ועיר
          </Link>
        </p>
      </div>
    </section>
  )
}
