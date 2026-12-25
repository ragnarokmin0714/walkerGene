'use client'

import { Pause, Play } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { setMotion, useMotion } from '@/lib/preferences'

/** 動態效果的總開關 */
export function MotionToggle() {
  const t = useTranslations('nav')
  const motion = useMotion()
  const label = motion ? t('motionOff') : t('motionOn')

  return (
    <Button aria-label={label} size="icon-lg" title={label} variant="ghost" onClick={() => setMotion(!motion)}>
      {motion ? <Pause /> : <Play />}
    </Button>
  )
}
