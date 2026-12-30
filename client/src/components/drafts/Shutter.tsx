'use client'

import { ChevronsDown, ChevronsUp } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useRef, useState } from 'react'
import { clamp } from '@/effects/core/math'

/** 手移動超過這麼多像素才算拉，不然就是按 */
const SLOP = 6

/** 開到哪裡：按一下全開或全關；抓著推超過畫面的四分之一放手，它會自己捲到底 */
function useShutter() {
  const box = useRef<HTMLDivElement>(null)
  const grab = useRef<{ y: number, from: number, moved: boolean } | null>(null)
  const [isOpen, setOpen] = useState(false)
  const [pull, setPull] = useState<number | null>(null)

  const move = ({ clientY }: React.PointerEvent) => {
    const { current } = grab
    const height = box.current?.clientHeight

    if (!current || !height) return
    if (Math.abs(clientY - current.y) > SLOP) current.moved = true
    if (current.moved) setPull(clamp(current.from + (current.y - clientY) / height))
  }

  const release = () => {
    const height = box.current?.clientHeight ?? 0

    // 手機上門比畫面高很多，拿整扇門來算的話手指推不到
    if (pull !== null && Math.abs(pull - Number(isOpen)) * height > Math.min(height, window.innerHeight) / 4) setOpen(!isOpen)
    setPull(null)
  }

  const press = () => {
    // 拉完放手也會觸發 click，那一次不算
    if (!grab.current?.moved) setOpen(!isOpen)
    grab.current = null
  }

  const handle = {
    onClick: press,
    onPointerCancel: () => {
      release()
      grab.current = null
    },
    onPointerDown: ({ currentTarget, pointerId, clientY }: React.PointerEvent) => {
      currentTarget.setPointerCapture(pointerId)
      grab.current = { y: clientY, from: Number(isOpen), moved: false }
    },
    onPointerMove: move,
    onPointerUp: release,
  }

  return { box, handle, isOpen, pull }
}

/** 鐵捲門：按把手開關，也可以抓著上下推 */
export function Shutter({ children }: { children: React.ReactNode }) {
  const t = useTranslations('drafts.red')
  const { box, handle, isOpen, pull } = useShutter()

  return (
    <div ref={box} className="shutter" data-pulling={pull !== null || undefined} style={{ '--open': pull ?? Number(isOpen) } as React.CSSProperties}>
      <div className="shutter-room" inert={!isOpen && pull === null}>{children}</div>
      <div className="shutter-curtain">
        <p aria-hidden="true" lang="en"><span>NEVER</span><span>OPENED</span></p>
        <button
          aria-expanded={isOpen}
          className="shutter-handle"
          data-lock="SHUTTER"
          type="button"
          {...handle}
        >
          {isOpen ? <ChevronsDown aria-hidden="true" /> : <ChevronsUp aria-hidden="true" />}
          <strong>{t(isOpen ? 'shutterDown' : 'shutterUp')}</strong>
          <small>{t('shutterHint')}</small>
        </button>
      </div>
      <div aria-hidden="true" className="shutter-roll" />
    </div>
  )
}
