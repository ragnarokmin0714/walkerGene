'use client'

import { useEffect, useState } from 'react'
import { Picture } from '@/components/media/Picture'
import { SLIDES } from '@/content/personal-site'
import { PHOTOS } from '@/content/photos'
import { useMotion } from '@/lib/preferences'

const HOLD = 4000

/** 首頁的輪播：四秒換一張，滑鼠移上去或正在操作時停住 */
export function Slides() {
  const [index, setIndex] = useState(0)
  const [held, setHeld] = useState(false)
  const motion = useMotion()
  const step = (by: number) => setIndex((current) => (current + by + SLIDES.length) % SLIDES.length)

  useEffect(() => {
    if (held || !motion) return undefined

    const timer = setInterval(() => step(1), HOLD)

    return () => clearInterval(timer)
  }, [held, motion])

  return (
    <section
      aria-label="New work"
      aria-roledescription="carousel"
      className="wg-slides"
      onBlur={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
    >
      {SLIDES.map((id, i) => (
        <div key={id} aria-hidden={i !== index} data-shown={i === index || undefined}>
          <Picture
            alt={PHOTOS[id].alt.en}
            className="h-auto w-full"
            eager={i === 0}
            id={`photos/${id}`}
            sizes="(min-width: 1200px) 1200px, 100vw"
          />
        </div>
      ))}
      <button aria-label="Previous photo" className="wg-arrow" data-side="left" type="button" onClick={() => step(-1)} />
      <button aria-label="Next photo" className="wg-arrow" data-side="right" type="button" onClick={() => step(1)} />
    </section>
  )
}
