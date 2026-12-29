'use client'

import { useEffect, useRef, useState } from 'react'
import { Camera, X } from 'lucide-react'
import { useLocale } from '@/lib/i18n/locale-provider'
import { validateImageFile } from '@/lib/storage/upload-request-image'
import { cn } from '@/lib/utils/cn'

export type PickedPhoto = { file: File; preview: string }
const MAX = 4

/** Optional photos for the existing quick-request form. */
export default function QuickRequestPhotos({
  photos,
  onChange,
  emphasize,
  disabled,
}: {
  photos: PickedPhoto[]
  onChange: (next: PickedPhoto[]) => void
  emphasize: boolean
  disabled: boolean
}) {
  const { t } = useLocale()
  const [error, setError] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const latest = useRef(photos)
  latest.current = photos

  useEffect(() => {
    if (emphasize) input.current?.focus()
  }, [emphasize])
  useEffect(() => () => latest.current.forEach((p) => URL.revokeObjectURL(p.preview)), [])

  return (
    <fieldset data-testid="vp-quick-photos" className={cn('rounded-2xl p-3', emphasize ? 'bg-primary/[0.06] ring-2 ring-primary/40' : 'bg-muted/60')}>
      <legend className="sr-only">{t('visualProof.photoHint')}</legend>
      <p aria-hidden className="mb-2 text-[15px] font-bold">{t('visualProof.photoHint')}</p>
      <div className="flex flex-wrap gap-2">
        {photos.map((p) => (
          <div key={p.preview} className="relative h-24 w-24">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.preview} alt="" className="h-full w-full rounded-xl object-cover" />
            <button
              type="button"
              disabled={disabled}
              aria-label={t('visualProof.removePhoto')}
              onClick={() => {
                URL.revokeObjectURL(p.preview)
                onChange(photos.filter((x) => x !== p))
              }}
              className="absolute end-0 top-0 flex h-11 w-11 items-start justify-end p-1"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0b1a30]/85 text-white"><X size={15} aria-hidden /></span>
            </button>
          </div>
        ))}
        {photos.length < MAX ? (
          <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-primary/35 bg-card px-4 text-sm font-bold text-primary focus-within:ring-2 focus-within:ring-primary">
            <Camera size={22} aria-hidden />
            {t('visualProof.addPhoto')}
            <input
              ref={input}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
              multiple
              disabled={disabled}
              className="sr-only"
              onChange={(e) => {
                setError(null)
                const next = [...photos]
                for (const file of Array.from(e.target.files ?? [])) {
                  const problem = validateImageFile(file)
                  if (problem) setError(problem)
                  else if (next.length < MAX) next.push({ file, preview: URL.createObjectURL(file) })
                }
                e.target.value = ''
                onChange(next)
              }}
            />
          </label>
        ) : null}
      </div>
      {error ? <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{error}</p> : null}
    </fieldset>
  )
}
