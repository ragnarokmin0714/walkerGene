'use client'

import { useEffect, useRef, useState } from 'react'
import { useMotion } from '@/lib/preferences'
import { cn } from '@/lib/utils'
import { UnsupportedError } from './core/context'
import type { EffectFactory, EffectFonts, EffectInstance } from './core/types'

export interface EffectProps<P> {
  params: P
  /** 給看不到畫面的人的說明 */
  label: string
  className?: string
  /** 瀏覽器畫不出來時改放這個，例如一句說明；沒給就留白 */
  fallback?: React.ReactNode
}

type Loader<P> = () => Promise<{ default: EffectFactory<P> }>

/** 畫布不會套用 CSS 的字型遞補，所以把頁面語言的漢字字型一起寫進清單 */
async function loadFonts(): Promise<EffectFonts> {
  const style = getComputedStyle(document.documentElement)
  const family = (name: string, fallback: string) =>
    [style.getPropertyValue(name), style.getPropertyValue('--han-sans'), fallback]
      .map((font) => font.trim())
      .filter(Boolean)
      .join(', ')
  const fonts = {
    mono: family('--font-jetbrains', 'monospace'),
    sans: family('--font-inter', 'sans-serif'),
    display: family('--font-barlow', 'sans-serif'),
  }

  // 字型載入失敗時用系統字型照樣畫，不要讓特效整個消失
  await Promise.allSettled([
    document.fonts.load(`400 12px ${fonts.mono}`),
    document.fonts.load(`800 12px ${fonts.mono}`),
    document.fonts.load(`600 12px ${fonts.sans}`),
    document.fonts.load(`700 12px ${fonts.display}`),
  ])

  return fonts
}

/** 等元素快要進入畫面再執行；回傳取消函式 */
function whenNear(element: Element, run: () => void): () => void {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return

    observer.disconnect()
    run()
  }, { rootMargin: '240px' })

  observer.observe(element)

  return () => observer.disconnect()
}

/**
 * 把繪圖引擎包成 React 元件：接近畫面時才下載程式與字型，
 * 離開頁面時停止迴圈、移除監聽。
 */
export function createEffect<P extends object>(load: Loader<P>, displayName: string) {
  function Effect({ params, label, className, fallback }: EffectProps<P>) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const instanceRef = useRef<EffectInstance<P> | null>(null)
    const latest = useRef(params)
    const motion = useMotion()
    const motionRef = useRef(motion)
    const [state, setState] = useState<'waiting' | 'ready' | 'failed'>('waiting')

    useEffect(() => {
      latest.current = params
      instanceRef.current?.update(params)
    }, [params])

    useEffect(() => {
      motionRef.current = motion
      instanceRef.current?.setMotion(motion)
    }, [motion])

    useEffect(() => {
      const canvas = canvasRef.current
      let cancelled = false

      if (!canvas) return undefined

      const cancelWait = whenNear(canvas, () => {
        Promise.all([load(), loadFonts()])
          .then(([{ default: create }, fonts]) => {
            if (cancelled) return

            instanceRef.current = create(canvas, latest.current, { fonts, motion: motionRef.current })
            setState('ready')
          })
          .catch((error: unknown) => {
            const report = error instanceof UnsupportedError ? console.warn : console.error

            report(`${displayName}:`, error)
            if (!cancelled) setState('failed')
          })
      })

      return () => {
        cancelled = true
        cancelWait()
        instanceRef.current?.destroy()
        instanceRef.current = null
      }
    }, [])

    if (state === 'failed' && fallback) return fallback

    return (
      <canvas
        ref={canvasRef}
        aria-label={label}
        className={cn(
          'block size-full transition-opacity duration-700 data-[state=waiting]:opacity-0',
          className,
        )}
        data-effect={displayName}
        data-state={state}
        role="img"
      />
    )
  }

  Effect.displayName = displayName

  return Effect
}
