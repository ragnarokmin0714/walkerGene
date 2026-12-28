'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { Curtain } from './Curtain'

/** 視窗出現到開始倒數、倒數多久、歸零到關上（毫秒）；照原版 */
const [WAIT, COUNT, LINGER] = [1300, 5000, 500]
const TICK = 40
const CODE = 'CHASER-2018'

/** 輸入祕技才會出現的優惠券，讀完五秒就自己銷毀 */
export function Coupon({ onClose }: { onClose: () => void }) {
  const t = useTranslations('chaser.coupon')
  const [left, setLeft] = useState(COUNT)
  const isBurnt = left <= 0

  useEffect(() => {
    const start = performance.now() + WAIT
    const timer = setInterval(() => {
      const now = COUNT - Math.max(0, performance.now() - start)

      setLeft(Math.max(0, now))
      if (now > -LINGER) return

      clearInterval(timer)
      onClose()
    }, TICK)

    return () => clearInterval(timer)
  }, [onClose])

  return (
    <Curtain label={t('title')} onClose={onClose}>
      <div className="chaser-coupon" data-burnt={isBurnt || undefined}>
        <p className="mb-2.5 text-xl font-bold">{t('title')}</p>
        <div className="relative mb-2.5 overflow-hidden bg-black/50 px-2 py-0.5 text-center font-bold">
          <p lang="en">{CODE}</p>
          <p>{t('offer')}</p>
          <span aria-hidden="true" className="chaser-coupon-flash" />
        </div>
        {/* 每秒跳 25 次的數字不要一直唸出來 */}
        <p aria-hidden="true" className="text-sm">
          {t.rich('countdown', {
            seconds: () => (
              <span className="inline-block w-[4.25rem] text-center text-xl font-bold tabular-nums">
                {(left / 1000).toFixed(2)}
              </span>
            ),
          })}
        </p>
      </div>
    </Curtain>
  )
}
