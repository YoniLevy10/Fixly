'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { ImageOff } from 'lucide-react'

/** Fills its positioned parent. Falls back in place so layout never shifts. */
export default function MediaImage({
  src,
  alt,
  sizes,
  priority = false,
  errorLabel,
  contain = false,
}: {
  src: string
  alt: string
  sizes: string
  priority?: boolean
  errorLabel: string
  contain?: boolean
}) {
  const [failed, setFailed] = useState(false)
  const ref = useRef<HTMLImageElement>(null)

  // An SSR image can fail before hydration attaches onError.
  useEffect(() => {
    const img = ref.current
    if (img && img.complete && img.naturalWidth === 0 && img.currentSrc) setFailed(true)
  }, [])

  if (failed || !src) {
    return (
      <span
        role="img"
        aria-label={`${alt}. ${errorLabel}`}
        data-testid="vp-media-error"
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-muted p-3 text-center text-sm font-medium text-foreground/70"
      >
        <ImageOff size={24} aria-hidden />
        {errorLabel}
      </span>
    )
  }

  return (
    <Image
      ref={ref}
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      // Local demo files are pre-sized; skip paid image optimization for them.
      unoptimized={src.startsWith('/')}
      onError={() => setFailed(true)}
      className={contain ? 'object-contain' : 'object-cover'}
    />
  )
}
