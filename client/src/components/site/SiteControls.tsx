'use client'

import { Lightbulb, LightbulbOff, Pause, Play } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { setMotion, setTheme, useMotion, useTheme } from '@/lib/preferences'
import { LanguageLink } from './LanguageLink'

/** 語言、燈光與動態效果的開關；手機放不下，語言改放在選單裡 */
export function SiteControls() {
  const t = useTranslations('nav')
  const theme = useTheme()
  const motion = useMotion()
  const isNight = theme === 'night'
  const lightsLabel = isNight ? t('lightsOn') : t('lightsOff')
  const motionLabel = motion ? t('motionOff') : t('motionOn')

  return (
    <div className="flex items-center gap-1">
      <LanguageLink className="px-2.5 py-2 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground max-sm:hidden" />
      <Button
        aria-label={motionLabel}
        size="icon-lg"
        title={motionLabel}
        variant="ghost"
        onClick={() => setMotion(!motion)}
      >
        {motion ? <Pause /> : <Play />}
      </Button>
      <Button
        aria-label={lightsLabel}
        size="icon-lg"
        title={lightsLabel}
        variant="ghost"
        onClick={() => setTheme(isNight ? 'day' : 'night')}
      >
        {isNight ? <Lightbulb /> : <LightbulbOff />}
      </Button>
    </div>
  )
}
