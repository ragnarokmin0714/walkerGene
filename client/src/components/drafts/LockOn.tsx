'use client'

import { useEffect, useRef } from 'react'

/** 沒有鎖定東西時，準星在滑鼠旁邊的大小 */
const IDLE = 34
/** 鎖定框比東西大一圈 */
const MARGIN = 10

/**
 * 準星：平常跟著滑鼠，碰到標了 data-lock 的東西就張開來框住它，旁邊寫名稱與座標。
 * 同時把滑鼠位置寫進 --px、--py（-1 到 1），歪的框靠這兩個值轉向滑鼠。只有滑鼠才有，觸控不需要。
 */
export function LockOn() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const frame = ref.current
    const page = frame?.closest('main')
    const label = frame?.querySelector('span')

    if (!frame || !page || !label || !window.matchMedia('(hover: hover)').matches) return undefined

    const listeners = new AbortController()
    const { signal } = listeners
    let target: Element | null = null
    let [x, y] = [0, 0]

    const follow = () => {
      const box = target?.getBoundingClientRect()
      const [left, top, width, height] = box
        ? [box.left - MARGIN, box.top - MARGIN, box.width + MARGIN * 2, box.height + MARGIN * 2]
        : [x - IDLE / 2, y - IDLE / 2, IDLE, IDLE]

      frame.dataset.locked = box ? 'on' : 'off'
      frame.style.cssText = `width:${width}px;height:${height}px;transform:translate(${left}px,${top}px)`
      label.textContent = box ? `${target?.getAttribute('data-lock')} ${Math.round(x)},${Math.round(y)}` : ''
      page.style.setProperty('--px', (x / window.innerWidth * 2 - 1).toFixed(3))
      page.style.setProperty('--py', (y / window.innerHeight * 2 - 1).toFixed(3))
    }

    page.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return

      ;[x, y] = [event.clientX, event.clientY]
      target = event.target instanceof Element ? event.target.closest('[data-lock]') : null
      follow()
    }, { signal, passive: true })
    page.addEventListener('pointerleave', () => {
      delete frame.dataset.locked
    }, { signal })
    // 捲動時東西會跑，框要跟著
    window.addEventListener('scroll', () => target && follow(), { signal, passive: true })

    return () => listeners.abort()
  }, [])

  return <div ref={ref} aria-hidden="true" className="lock-on"><span lang="en" /></div>
}
