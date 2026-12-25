'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { Controls } from './Controls'
import { SectorWheel } from './SectorWheel'
import { SPECIMENS, type Specimen } from './specimens'
import { TiltList } from './TiltList'
import { UsageCode } from './UsageCode'
import type { Settings } from './specimens/define'

const PANEL_ID = 'lab-stage'

const initialSettings = ({ seed, sliders }: Specimen): Settings => ({
  seed,
  values: Object.fromEntries(sliders.map(({ key, initial }) => [key, initial])),
})

/** 會影響結構的設定；其中一項改變就重建整個特效 */
const buildKey = ({ id, sliders }: Specimen, { seed, values }: Settings): string =>
  [id, seed, ...sliders.filter(({ rebuild }) => rebuild).map(({ key }) => values[key])].join('/')

interface StageProps {
  specimen: Specimen
  codeOpen: boolean
  onCodeToggle: (open: boolean) => void
}

/** 展示台：目前選到的特效與它的設定。換展品時由外層用 key 重置 */
function Stage({ specimen, codeOpen, onCodeToggle }: StageProps) {
  const t = useTranslations('lab')
  const { id, sliders, Render, usage } = specimen
  const text = t(`effects.${id}.text`)
  const initial = initialSettings(specimen)
  const [settings, setSettings] = useState(initial)

  return (
    <div
      aria-labelledby={`tab-${id}`}
      className="grid min-w-0 gap-x-10 gap-y-6 xl:grid-cols-[minmax(0,1fr)_17rem] xl:grid-rows-[auto_1fr_auto]"
      id={PANEL_ID}
      role="tabpanel"
    >
      <div className="flex h-[clamp(20rem,46svh,30rem)] lg:h-[clamp(20rem,62svh,40rem)] items-center overflow-hidden xl:row-span-2">
        <Render
          key={buildKey(specimen, settings)}
          canvas={{
            label: text,
            fallback: <p className="m-auto px-4 text-center text-muted-foreground">{t('failed')}</p>,
          }}
          settings={settings}
        />
      </div>
      <div className="grid content-start gap-2">
        <h2 className="text-3xl">{t(`effects.${id}.name`)}</h2>
        <p className="text-muted-foreground">{text}</p>
      </div>
      <Controls initial={initial} settings={settings} sliders={sliders} onChange={setSettings} />
      <UsageCode code={usage(settings, text)} open={codeOpen} onToggle={onCodeToggle} />
    </div>
  )
}

/** 輪盤轉到哪一件；網址的 #展品 會跟著換，也能直接帶著它進來 */
function useWheel() {
  const [turn, setTurn] = useState(0)
  const count = SPECIMENS.length
  const selected = (turn % count + count) % count

  const select = (index: number) => {
    const distance = ((index - selected) % count + count * 1.5) % count - count / 2

    setTurn(turn + Math.round(distance))
    history.replaceState(null, '', `#${SPECIMENS[index].id}`)
  }

  // 伺服器端看不到 hash，所以在掛載後才處理
  useEffect(() => {
    const index = SPECIMENS.findIndex(({ id }) => `#${id}` === location.hash)

    if (index > 0) setTurn(index)
  }, [])

  return { turn, selected, select }
}

/** 特效室主控台：左邊輪盤選展品，右邊一次只播放一件 */
export function LabConsole() {
  const t = useTranslations('lab')
  const { turn, selected, select } = useWheel()
  const [codeOpen, setCodeOpen] = useState(false)
  const names = SPECIMENS.map(({ id }) => ({ id, name: t(`effects.${id}.name`) }))

  return (
    <div
      className="dark grid gap-8 overflow-x-clip border-y border-line bg-vitrine py-8 text-foreground lg:grid-cols-[25rem_minmax(0,1fr)] lg:gap-10"
      data-slot="lab-console"
    >
      <div className="relative h-[19rem] overflow-y-clip lg:h-[34rem]">
        <SectorWheel
          className="absolute top-1/2 left-0 h-[21rem] -translate-x-1/2 -translate-y-1/2 lg:h-[27rem]"
          items={SPECIMENS}
          turn={turn}
          onSelect={select}
        />
        <TiltList
          className="absolute inset-y-0 right-6 left-[11.5rem] lg:right-4 lg:left-[14.5rem]"
          items={names}
          label={t('choose')}
          panelId={PANEL_ID}
          selected={selected}
          onSelect={select}
        />
      </div>
      <div className="min-w-0 px-5 lg:pr-[clamp(1.25rem,4vw,4rem)] lg:pl-0">
        <Stage
          key={SPECIMENS[selected].id}
          codeOpen={codeOpen}
          specimen={SPECIMENS[selected]}
          onCodeToggle={setCodeOpen}
        />
      </div>
    </div>
  )
}
