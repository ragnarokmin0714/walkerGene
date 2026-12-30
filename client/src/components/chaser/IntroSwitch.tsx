'use client'

import { useTranslations } from 'next-intl'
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

  return (
    <div aria-label={t('intro')} className="flex items-center" role="group">
      <span aria-hidden="true" className="mr-2 text-muted-foreground max-lg:hidden">{t('intro')}</span>
      {ARTS.map((item) => (
        <button
          key={item}
          aria-pressed={item === art}
          className="h-7 cursor-pointer border border-input px-2.5 max-sm:px-1.5 text-muted-foreground transition-colors not-first-of-type:border-l-0 hover:text-foreground disabled:cursor-default disabled:opacity-50 aria-pressed:bg-secondary aria-pressed:text-foreground"
          disabled={!motion}
          type="button"
          onClick={() => start(item)}
        >
          {t(`art.${item}`)}
        </button>
      ))}
    </div>
  )
}
