'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

interface CurtainProps {
  label: string
  /** 按 Esc */
  onClose: () => void
  className?: string
  children: React.ReactNode
}

/** 蓋住選單以下整個畫面的黑幕，中間放一個視窗；開著的時候後面的東西碰不到 */
export function Curtain({ label, onClose, className, children }: CurtainProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current

    dialog?.showModal()

    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={cn('chaser-curtain', className)}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      {children}
    </dialog>
  )
}
