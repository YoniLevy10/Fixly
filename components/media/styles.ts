const base =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-center text-base font-extrabold transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary'

export const ctaPrimary = `${base} bg-secondary text-secondary-foreground hover:brightness-105`
export const ctaSecondary = `${base} bg-primary/[0.08] text-primary hover:bg-primary/[0.14]`
export const ctaQuiet =
  'inline-flex min-h-11 items-center gap-1 rounded-lg text-[15px] font-bold text-primary underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary'
export const panel = 'rounded-[var(--radius-lg)] bg-card shadow-[0_1px_2px_rgba(11,26,48,0.06),0_8px_24px_-12px_rgba(11,26,48,0.14)]'
