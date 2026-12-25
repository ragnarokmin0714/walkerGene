'use client'

import { useEffect, useRef } from 'react'
import { useTheme } from '@/lib/preferences'

const TARGETS = 'a[href], button, [role="tab"], input, label'

function Brackets() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = ref.current
    const listeners = new AbortController()
    const { signal } = listeners
    let target: Element | null = null

    if (!box) return undefined

    const follow = () => {
      if (!target?.isConnected) {
        delete box.dataset.locked

        return
      }

      const { left, top, width, height } = target.getBoundingClientRect()

      box.dataset.locked = ''
      box.style.translate = `${left}px ${top}px`
      box.style.width = `${width}px`
      box.style.height = `${height}px`
    }

    const aim = (event: Event) => {
      target = event.target instanceof Element ? event.target.closest(TARGETS) : null
      follow()
    }

    document.addEventListener('pointerover', aim, { signal, passive: true })
    document.addEventListener('focusin', aim, { signal })
    window.addEventListener('scroll', follow, { signal, passive: true, capture: true })
    window.addEventListener('resize', follow, { signal, passive: true })

    return () => listeners.abort()
  }, [])

  return <div ref={ref} aria-hidden="true" className="target-lock" />
}

/** 衛星追蹤的鎖定框：滑鼠或鍵盤移到哪個連結，方框就飛過去框住它 */
export function TargetLock() {
  return useTheme() === 'satellite' ? <Brackets /> : null
}
