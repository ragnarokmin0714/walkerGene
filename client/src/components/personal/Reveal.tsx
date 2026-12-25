'use client'

import { useEffect, useRef } from 'react'

/** 捲動時的進場方式，名稱沿用當年的 AOS 函式庫；樣式寫在 reveal.css */
export type Fx =
  | 'fade-up' | 'fade-down' | 'fade-left' | 'fade-right' | 'fade-down-right' | 'zoom-in' | 'zoom-in-down' | 'flip-left'

/**
 * 一起進場的一組東西：整組的上緣進入畫面後，裡面標了 data-fx 的元素各自用自己的方式出現，只出現一次。
 * 沒有 JavaScript 或停用動態效果時，CSS 會讓它們直接顯示。
 */
export function Reveal({ children, ...props }: React.ComponentProps<'div'>) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current

    if (!element) return undefined

    const observer = new IntersectionObserver(([entry]) => {
      // 已經捲過頭的也要顯示，例如重新整理時停在頁面中間
      if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return

      element.dataset.shown = ''
      observer.disconnect()
    }, { rootMargin: '0px 0px -120px' })

    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  return <div ref={ref} data-reveal="" {...props}>{children}</div>
}
