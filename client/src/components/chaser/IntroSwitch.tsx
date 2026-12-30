'use client'

import { useTranslations } from 'next-intl'
import { VersionSwitch } from '@/components/restored/VersionSwitch'
import { useMotion } from '@/lib/preferences'
import { useIntro, type IntroArt } from './intro'

const ARTS: readonly IntroArt[] = ['original', 'redrawn']

/** 用原圖或重畫的版本，從頭再播一次開場 */
export function IntroSwitch() {
  const t = useTranslations('chaser')
  const { art, play } = useIntro()
  const motion = useMotion()

  const start = (next: IntroArt) => {
    window.scrollTo({ top: 0 })
    play(next)
  }

  return <VersionSwitch disabled={!motion} label={t('intro')} options={ARTS.map((value) => ({ value, label: t(`art.${value}`) }))} value={art} onPick={start} />
}
