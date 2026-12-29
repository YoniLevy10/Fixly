'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Check, RotateCcw } from 'lucide-react'
import { FixlyMark } from '@/components/brand/FixlyMark'
import LanguageToggle from '@/components/i18n/LanguageToggle'
import BeforeAfter, { ZoomableImage } from '@/components/media/BeforeAfter'
import DemoBadge from '@/components/media/DemoBadge'
import MediaPreview from '@/components/media/MediaPreview'
import { ctaPrimary, ctaQuiet, ctaSecondary, panel } from '@/components/media/styles'
import ProfessionalTrustSummary, { TrustBadge } from '@/components/professionals/ProfessionalTrustSummary'
import RequestStatusBadge from '@/components/shared/RequestStatusBadge'
import Button from '@/components/ui/Button'
import { DEMO_PROFESSIONAL_ID } from '@/lib/auth/constants'
import { fetchProfessional } from '@/lib/data/fetch-professional'
import { useLocale } from '@/lib/i18n/locale-provider'
import { routes } from '@/lib/routes'
import { cn } from '@/lib/utils/cn'
import { getShowcaseCase } from '@/lib/visual-proof/demo-fixtures'
import { buildTrustSummary } from '@/lib/visual-proof/trust'
import type { MockRequest } from '@/mock/requests'
import type { RequestStatus } from '@/shared/constants/request-status'
import { createRequestApi, updateRequestStatusApi } from '@/shared/hooks/use-requests-api'
import type { Professional } from '@/types/professional'

const COPY = {
  he: {
    steps: ['תקלה', 'התאמה', 'ביצוע', 'תוצאה', 'מנהל'],
    titles: [
      'לקוח עסקי לא צריך לרדוף אחרי ספקים',
      'Fixly מוצאת מי מתאים לעבודה',
      'הקריאה נפתחה',
      'העבודה הושלמה ומתועדת',
      'מנהל התחזוקה רואה מה נסגר',
    ],
    leads: [
      'תקלה אחת נכנסת ממערכת ניהול הבניין או מלקוח עסקי.',
      'ההתאמה נעשית לפי מקצוע, אזור, זמינות וביצועים.',
      'בעל המקצוע מקבל את הקריאה ומעדכן. אין צורך בשיחות בירור.',
      'תמונות לפני ואחרי וסיכום קצר, גלויים רק למי שמורשה לראות את העבודה.',
      'ביקוש מ-BINO ומלקוחות עסקיים, התאמה לפי ביצועים וראיה לכל עבודה.',
    ],
    place: 'בניין לדוגמה · מטבחון משותף · תל אביב',
    urgency: 'דחיפות: רגילה',
    criteria: ['מקצוע: אינסטלציה', 'אזור: תל אביב', 'זמינות', 'ביצועים קודמים'],
    toProfile: 'לתיק העבודות',
    next: ['למצוא בעל מקצוע', 'לפתוח קריאה'],
    advance: { pending: 'בעל המקצוע מקבל', accepted: 'יציאה לדרך', on_the_way: 'תחילת עבודה', in_progress: 'סיום וצירוף תיעוד' } as Record<string, string>,
    toManager: 'לתצוגת המנהל',
    done: 'מה בוצע',
    doneText: 'הסיפון הישן הוחלף בחדש. החיבורים נאטמו ונבדקו תחת זרימת מים. האזור יובש.',
    future: 'המחשה בלבד: שמירת תיעוד אמיתי מתוכננת לשלב הבא.',
    withDoc: 'יש תיעוד',
    noDoc: 'ללא תיעוד',
    other: 'תאורה בחדר מדרגות',
    tracking: 'פתיחה במסך המעקב',
    restart: 'להתחיל מחדש',
    home: 'למסך הבית',
    error: 'הפעולה נכשלה. נסו שוב.',
    note: 'תרחיש הדגמה. כל הנתונים והאיורים לדוגמה.',
    jobTitle: '[דמו] נזילה מתחת לכיור',
  },
  en: {
    steps: ['Fault', 'Match', 'Work', 'Result', 'Manager'],
    titles: [
      'Business customers should not chase suppliers',
      'Fixly finds the right fit',
      'The job is open',
      'The job is done and documented',
      'The maintenance manager sees what closed',
    ],
    leads: [
      'A single fault arrives from building management or a business customer.',
      'Matching uses trade, area, availability and performance.',
      'The professional accepts and posts updates. No follow-up calls needed.',
      'Before and after images with a short summary, visible only to authorized people.',
      'Demand from BINO and businesses, performance-based matching, proof for every job.',
    ],
    place: 'Sample building · shared kitchenette · Tel Aviv',
    urgency: 'Urgency: normal',
    criteria: ['Trade: plumbing', 'Area: Tel Aviv', 'Availability', 'Past performance'],
    toProfile: 'View portfolio',
    next: ['Find a professional', 'Open the job'],
    advance: { pending: 'Professional accepts', accepted: 'Head out', on_the_way: 'Start work', in_progress: 'Finish and attach proof' } as Record<string, string>,
    toManager: 'Manager view',
    done: 'What was done',
    doneText: 'The old trap was replaced. Joints were sealed and tested under running water. The area was dried.',
    future: 'Illustration only: storing real proof is planned for a later phase.',
    withDoc: 'Documented',
    noDoc: 'No documentation',
    other: 'Stairwell lighting',
    tracking: 'Open tracking screen',
    restart: 'Start over',
    home: 'Go home',
    error: 'That did not work. Please try again.',
    note: 'Demo scenario. All data and illustrations are samples.',
    jobTitle: '[Demo] Leak under the sink',
  },
}

const FLOW: RequestStatus[] = ['pending', 'accepted', 'on_the_way', 'in_progress', 'completed']

export default function VisualProofDemo() {
  const { locale, t } = useLocale()
  const c = COPY[locale]
  const item = getShowcaseCase(locale)
  const [step, setStep] = useState(0)
  const [pro, setPro] = useState<Professional | null>(null)
  const [job, setJob] = useState<MockRequest | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const first = useRef(true)

  useEffect(() => {
    fetchProfessional(DEMO_PROFESSIONAL_ID).then((p) => setPro(p ?? null)).catch(() => {})
  }, [])
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    heading.current?.focus()
  }, [step])

  if (!item?.before || !item.after) return null
  const media = { locale, source: 'demo' as const, category: 'plumbing' }

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setError(false)
    try {
      await fn()
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  const open = () =>
    run(async () => {
      setJob(
        await createRequestApi({
          customerName: 'Fixly demo',
          customerPhone: '',
          professionalId: DEMO_PROFESSIONAL_ID,
          professionalName: pro?.name ?? '',
          category: 'אינסטלציה',
          title: c.jobTitle,
          description: c.jobTitle,
          location: 'תל אביב',
          images: [new URL(item.before!.src, window.location.origin).href],
        }),
      )
      setStep(2)
    })

  const advance = () =>
    run(async () => {
      if (!job) return
      const next = FLOW[FLOW.indexOf(job.status) + 1]
      if (!next) return
      setJob(await updateRequestStatusApi(job.id, next))
      if (next === 'completed') setStep(3)
    })

  const action =
    step === 0 ? { label: c.next[0], fn: () => setStep(1) }
    : step === 1 ? { label: c.next[1], fn: open }
    : step === 2 && job ? { label: c.advance[job.status], fn: advance }
    : step === 3 ? { label: c.toManager, fn: () => setStep(4) }
    : null

  return (
    <div data-testid="vp-demo" className="mx-auto max-w-5xl px-4 pb-16 pt-4 lg:px-8 lg:pt-8">
      <header className="mb-6 flex items-center justify-between gap-3">
        <Link href={routes.home} aria-label="Fixly" className="flex h-11 items-center gap-2 text-lg font-extrabold">
          <FixlyMark size={36} className="rounded-xl" alt="" />
          Fixly
        </Link>
        <LanguageToggle className="h-11 min-w-11" />
      </header>

      <ol className="mb-8 grid grid-cols-5 gap-1.5">
        {c.steps.map((s, i) => (
          <li key={s} aria-current={i === step ? 'step' : undefined} className="min-w-0">
            <span className={cn('block h-1.5 rounded-full', i <= step ? 'bg-primary' : 'bg-border')} />
            <span className={cn('mt-2 block truncate text-xs sm:text-sm', i === step ? 'font-extrabold text-foreground' : 'text-foreground/70')}>{s}</span>
          </li>
        ))}
      </ol>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <div className="lg:pt-4">
          <DemoBadge locale={locale} />
          <h1 ref={heading} tabIndex={-1} className="mt-3 text-[28px] font-extrabold leading-tight outline-none lg:text-4xl">{c.titles[step]}</h1>
          <p className="mt-3 text-base leading-relaxed text-foreground/80 lg:text-lg">{c.leads[step]}</p>
        </div>

        <div className={`${panel} min-w-0 self-start p-4 lg:row-span-2 lg:p-6`}>
          {step === 0 ? (
            <>
              <ZoomableImage media={item.before} priority {...media} />
              <h2 className="mt-4 text-xl font-extrabold">{item.title}</h2>
              <p className="mt-1 text-[15px] text-foreground/75">{c.place}</p>
              <p className="text-[15px] text-foreground/75">{c.urgency}</p>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <ul className="mb-5 flex flex-wrap gap-2">
                {c.criteria.map((x) => (
                  <li key={x} className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm font-semibold">
                    <Check size={15} className="text-primary" aria-hidden />{x}
                  </li>
                ))}
              </ul>
              {pro ? (
                <div className="overflow-hidden rounded-[var(--radius-md)] ring-1 ring-border">
                  <MediaPreview media={item.after} fallbackLabel={pro.name} locale={locale} ratio="16/9" />
                  <div className="space-y-2 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-extrabold">{pro.name}</h2>
                      <TrustBadge trust={buildTrustSummary(pro)} locale={locale} />
                    </div>
                    <ProfessionalTrustSummary trust={buildTrustSummary(pro)} locale={locale} />
                    <Link href={routes.professional(pro.id)} className={ctaQuiet}>{c.toProfile}</Link>
                  </div>
                </div>
              ) : null}
            </>
          ) : null}

          {step === 2 && job ? (
            <div data-testid="vp-demo-job">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2" aria-live="polite">
                <h2 className="text-xl font-extrabold">{item.title}</h2>
                <RequestStatusBadge status={job.status} />
              </div>
              <ol className="space-y-4">
                {FLOW.map((s, i) => {
                  const at = FLOW.indexOf(job.status)
                  return (
                    <li key={s} className={cn('flex items-center gap-3 text-base', i <= at ? 'font-bold' : 'text-foreground/60')}>
                      <span className={cn('flex h-8 w-8 items-center justify-center rounded-full', i <= at ? 'bg-primary text-white' : 'border-2 border-border')}>
                        {i <= at ? <Check size={16} aria-hidden /> : null}
                      </span>
                      {t(`status.${s}`)}
                    </li>
                  )
                })}
              </ol>
              <Link href={routes.tracking(job.id)} className={`${ctaQuiet} mt-4`}>{c.tracking}</Link>
            </div>
          ) : null}

          {step === 3 ? (
            <>
              <BeforeAfter before={item.before} after={item.after} {...media} />
              <h2 className="mt-4 text-lg font-extrabold">{c.done}</h2>
              <p className="mt-1 text-[15px] leading-relaxed text-foreground/80">{c.doneText}</p>
              <p className="mt-3 text-sm text-muted-foreground">{c.future}</p>
            </>
          ) : null}

          {step === 4 ? (
            <ul className="divide-y divide-border">
              {[
                { title: item.title, status: 'completed' as const, m: item.after, doc: c.withDoc },
                { title: c.other, status: 'in_progress' as const, m: null, doc: c.noDoc },
              ].map((row) => (
                <li key={row.title} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="w-28 shrink-0 overflow-hidden rounded-xl">
                    <MediaPreview media={row.m} fallbackLabel={row.title} locale={locale} />
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <p className="font-bold">{row.title}</p>
                    <RequestStatusBadge status={row.status} size="sm" />
                    <p className="text-sm text-foreground/75">{row.doc}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="space-y-3 lg:col-start-1">
          {error ? <p role="alert" className="text-[15px] font-semibold text-red-700">{c.error}</p> : null}
          {action ? (
            <Button onClick={action.fn} disabled={busy} className="min-h-[52px] rounded-xl">{action.label}</Button>
          ) : (
            <>
              <Link href={routes.home} className={`${ctaPrimary} w-full`}>{c.home}</Link>
              <button type="button" className={`${ctaSecondary} w-full`} onClick={() => { setJob(null); setStep(0) }}>
                <RotateCcw size={17} aria-hidden />{c.restart}
              </button>
            </>
          )}
          <p className="text-sm text-muted-foreground">{c.note}</p>
        </div>
      </div>
    </div>
  )
}
