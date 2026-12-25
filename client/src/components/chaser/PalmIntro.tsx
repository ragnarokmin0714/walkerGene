'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef } from 'react'
import { Picture } from '@/components/media/Picture'
import { PalmScan } from '@/effects/palm-scan'
import { useMotion } from '@/lib/preferences'
import { useIntro } from './intro'

/** 五個指尖的掃描環：位置照原版，數字是第幾秒鎖定 */
const FINGERS: readonly { at: number, style: React.CSSProperties }[] = [
  { at: 1.2, style: { top: '38%', left: '-5%' } },
  { at: 1.7, style: { top: '2%', left: '13%' } },
  { at: 2.2, style: { top: '-5%', left: '34%' } },
  { at: 2.7, style: { top: 0, right: '16%' } },
  { at: 3.2, style: { top: '18%', right: '-9%' } },
]

const PALM_SIZES = '(min-width: 56rem) 21vw, 12rem'
/** 重畫的版本要先下載程式，所以多留一點時間才讓開 */
const REDRAWN_LEAVE = { '--leave': '9.4s' } as React.CSSProperties

/** 當年自己畫的掌紋、掃描環與警示牌 */
function OriginalPalm() {
  return (
    <div className="relative w-[22.5%] min-w-[200px] p-2.5">
      <div className="absolute top-2.5 left-2.5 w-full">
        <Picture alt="" className="chaser-area h-auto w-full" id="chaser-area-ring" sizes={PALM_SIZES} eager />
      </div>
      <div className="relative">
        <Picture alt="" className="chaser-palm h-auto w-full" id="chaser-palm" sizes={PALM_SIZES} eager />
        <div className="chaser-fingers">
          {FINGERS.map(({ at, style }) => (
            <div key={at} style={{ ...style, '--at': `${at}s` } as React.CSSProperties}>
              <Picture alt="" className="h-auto w-full" id="chaser-finger-ring" sizes="7rem" eager />
            </div>
          ))}
        </div>
        <Picture
          alt=""
          className="chaser-alert absolute inset-0 m-auto h-auto w-full max-[850px]:max-w-[80%] max-[767px]:max-w-1/2 max-[450px]:max-w-[40%]"
          id="chaser-alert"
          sizes="85vw"
          eager
        />
      </div>
    </div>
  )
}

/** 重新畫過的版本：全部由程式畫出來 */
function RedrawnPalm({ font }: PalmIntroProps) {
  const t = useTranslations('chaser')

  return (
    <div aria-hidden="true" className="absolute inset-0 max-md:top-10">
      <PalmScan
        label={t('intro')}
        params={{ title: 'BIOMETRIC SECURITY DETECTED', subtitle: 'MODULE SCAN COMPLETE', font }}
      />
    </div>
  )
}

interface PalmIntroProps {
  /** 警示牌的字型 */
  font: string
}

/** 進入檔案之前的掌紋掃描；自己會播完，點一下或按任何鍵都能跳過 */
export function PalmIntro({ font }: PalmIntroProps) {
  const t = useTranslations('chaser')
  const { art, run, playing, finish } = useIntro()
  const motion = useMotion()
  const ref = useRef<HTMLDivElement>(null)

  // 停用動態時不播；程式載入得比動畫慢，錯過結束事件時補收尾
  useEffect(() => {
    if (!playing) return undefined

    if (!motion || (ref.current && getComputedStyle(ref.current).visibility === 'hidden')) {
      finish()

      return undefined
    }

    window.addEventListener('keydown', finish)

    return () => window.removeEventListener('keydown', finish)
  }, [playing, motion, finish])

  if (!playing) return null

  return (
    <div
      key={`${art}-${run}`}
      ref={ref}
      className="chaser-scan chaser-lines p-2.5"
      style={art === 'redrawn' ? REDRAWN_LEAVE : undefined}
      onAnimationEnd={({ animationName }) => animationName === 'chaser-leave' && finish()}
      onClick={finish}
    >
      <div className="chaser-scan-screen size-full">
        {/* 手機上整個畫面比螢幕高很多，所以把掃描留在看得到的範圍中央 */}
        <div className="chaser-scan-view sticky grid place-items-center">
          <button
            className="chaser-tech chaser-tech-bold absolute top-2.5 left-2.5 cursor-pointer text-left"
            data-size="3"
            type="button"
          >
            <span lang="en">SUPREME AUTHORITY ACCESS</span>
            <span className="sr-only">：{t('skip')}</span>
          </button>
          {art === 'original' ? <OriginalPalm /> : <RedrawnPalm font={font} />}
          <p aria-hidden="true" className="absolute inset-x-0 bottom-3 text-center text-sm">{t('skip')}</p>
        </div>
      </div>
    </div>
  )
}
