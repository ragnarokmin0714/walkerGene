'use client'

import { MonitorCog } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import { Button } from '@/components/ui/button'
import { setTheme, useMotion, useTheme } from '@/lib/preferences'
import { THEMES } from '@/lib/themes'
import { withTransition } from '@/lib/transition'

/** 外觀選單。瀏覽器內建的 popover 自己會處理 Esc 和點外面關閉，不必多載一個函式庫 */
export function LookMenu() {
  const t = useTranslations('nav')
  const id = useId()
  const theme = useTheme()
  const motion = useMotion()
  const label = t('lookNow', { name: t(`looks.${theme}.name`) })

  return (
    <>
      <Button aria-label={label} popoverTarget={id} size="icon-lg" title={label} variant="ghost">
        <MonitorCog />
      </Button>
      <div aria-label={t('look')} className="look-menu" id={id} popover="auto" role="radiogroup">
        {THEMES.map((name) => (
          <label key={name} className="look-option">
            <input
              aria-describedby={`${id}-${name}`}
              checked={theme === name}
              className="sr-only"
              name={id}
              type="radio"
              value={name}
              onChange={() => withTransition(motion, () => setTheme(name), 'look')}
            />
            <span aria-hidden="true" className="look-swatch" data-look={name} />
            <span className="font-medium">{t(`looks.${name}.name`)}</span>
            <span className="col-start-2 text-sm text-muted-foreground" id={`${id}-${name}`}>
              {t(`looks.${name}.text`)}
            </span>
          </label>
        ))}
      </div>
    </>
  )
}
