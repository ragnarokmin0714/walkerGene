'use client'

import { Dices, RotateCcw } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import type { Settings, SliderSpec } from './specimens/define'

interface ControlsProps {
  sliders: readonly SliderSpec[]
  settings: Settings
  initial: Settings
  onChange: (settings: Settings) => void
}

const MAX_SEED = 9999

function SeedField({ seed, onChange }: { seed: number, onChange: (seed: number) => void }) {
  const t = useTranslations('lab')

  return (
    <div className="flex items-end gap-2">
      <label className="grid flex-1 gap-1 text-sm text-muted-foreground">
        {t('seed')}
        <input
          className="h-9 w-full rounded-md border border-input bg-transparent px-3 font-mono text-base text-foreground"
          max={MAX_SEED}
          min={0}
          type="number"
          value={seed}
          onChange={(event) => onChange(Math.min(MAX_SEED, Math.max(0, event.currentTarget.valueAsNumber || 0)))}
        />
      </label>
      <Button variant="secondary" onClick={() => onChange(1 + Math.floor(Math.random() * MAX_SEED))}>
        <Dices />
        {t('newSeed')}
      </Button>
    </div>
  )
}

/** 種子與滑桿；同一組數字永遠畫出同一張圖 */
export function Controls({ sliders, settings, initial, onChange }: ControlsProps) {
  const t = useTranslations('lab')
  const { seed, values } = settings

  return (
    <div className="grid content-start gap-4">
      {seed !== undefined && <SeedField seed={seed} onChange={(next) => onChange({ ...settings, seed: next })} />}
      {sliders.map(({ key, min, max, step }) => (
        <label key={key} className="grid grid-cols-[1fr_auto] gap-x-4 text-sm text-muted-foreground">
          {t(`sliders.${key}`)}
          <span className="text-foreground tabular-nums">{values[key]}</span>
          <input
            className="col-span-2 h-6 w-full cursor-pointer accent-hall"
            max={max}
            min={min}
            step={step}
            type="range"
            value={values[key]}
            onChange={(event) => onChange({
              seed,
              values: { ...values, [key]: event.currentTarget.valueAsNumber },
            })}
          />
        </label>
      ))}
      <Button className="justify-self-start" variant="ghost" onClick={() => onChange(initial)}>
        <RotateCcw />
        {t('reset')}
      </Button>
    </div>
  )
}
