'use client'

import { useMessages, useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { FilterBar } from '@/components/site/FilterBar'
import { GROUPS, type ExhibitGroup } from '@/content/exhibits'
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
  const { exhibits: texts } = useMessages()
  const { id, sliders, Render, usage } = specimen
  const { name, text } = texts[id]
  const initial = initialSettings(specimen)
  const [settings, setSettings] = useState(initial)

  return (
    <div
      aria-labelledby={`tab-${id}`}
      className="grid min-w-0 gap-x-10 gap-y-6 xl:grid-cols-[minmax(0,1fr)_17rem] xl:grid-rows-[auto_1fr_auto]"
      id={PANEL_ID}
      role="tabpanel"
    >
      <div className="dark flex h-[clamp(20rem,46svh,30rem)] items-center overflow-hidden text-foreground lg:h-[clamp(20rem,62svh,40rem)] xl:row-span-2">
        <Render
          key={buildKey(specimen, settings)}
          canvas={{
            label: text,
            fallback: <p className="m-auto px-4 text-center text-muted-foreground">{t('failed')}</p>,
          }}
          settings={settings}
          texts={texts}
        />
      </div>
      <div className="grid content-start gap-2">
        <h2 className="text-3xl">{name}</h2>
        <p className="text-muted-foreground">{text}</p>
      </div>
      <Controls initial={initial} settings={settings} sliders={sliders} onChange={setSettings} />
      <UsageCode code={usage(settings, text, texts)} open={codeOpen} onToggle={onCodeToggle} />
    </div>
  )
}

const inGroup = (group: ExhibitGroup | null): readonly Specimen[] =>
  group ? SPECIMENS.filter((specimen) => specimen.group === group) : SPECIMENS

/** 輪盤上有哪些展品、轉到哪一件；網址的 #展品 會跟著換，也能直接帶著它進來 */
function useWheel() {
  const [group, setGroup] = useState<ExhibitGroup | null>(null)
  const [turn, setTurn] = useState(0)
  const items = inGroup(group)
  const count = items.length
  const selected = (turn % count + count) % count

  const show = ({ id }: Specimen) => history.replaceState(null, '', `#${id}`)

  const select = (index: number) => {
    const distance = ((index - selected) % count + count * 1.5) % count - count / 2

    setTurn(turn + Math.round(distance))
    show(items[index])
  }

  /** 換一組：正在看的那一件也在新的一組裡就留著，不然從第一件開始 */
  const filter = (next: ExhibitGroup | null) => {
    const kept = inGroup(next)
    const index = Math.max(0, kept.indexOf(items[selected]))

    setGroup(next)
    setTurn(index)
    show(kept[index])
  }

  // 伺服器端看不到 hash，所以在掛載後才處理
  useEffect(() => {
    const index = SPECIMENS.findIndex(({ id }) => `#${id}` === location.hash)

    if (index > 0) setTurn(index)
  }, [])

  return { group, items, turn, selected, select, filter }
}

/** 特效室主控台：上面選分類，左邊輪盤選展品，右邊一次只播放一件 */
export function LabConsole() {
  const t = useTranslations('lab')
  const { exhibits: texts } = useMessages()
  const { group, items, turn, selected, select, filter } = useWheel()
  const [codeOpen, setCodeOpen] = useState(false)
  const names = items.map(({ id }) => ({ id, name: texts[id].name }))
  const options = [null, ...GROUPS].map((value) => ({
    value, label: value ? t(`groups.${value}`) : t('all'), count: inGroup(value).length,
  }))

  return (
    <div
      className="dark grid gap-8 overflow-x-clip border-y border-line bg-vitrine py-8 text-foreground lg:grid-cols-[25rem_minmax(0,1fr)] lg:gap-x-10"
      data-slot="lab-console"
    >
      <div className="px-[clamp(1.25rem,4vw,4rem)] lg:col-span-2">
        <FilterBar label={t('filter')} options={options} selected={group} onSelect={filter} />
      </div>
      <div className="relative h-[19rem] overflow-y-clip lg:h-[34rem]">
        <SectorWheel
          className="absolute top-1/2 left-0 h-[21rem] -translate-x-1/2 -translate-y-1/2 lg:h-[27rem]"
          items={items}
          turn={turn}
          onSelect={select}
        />
        <TiltList
          className="absolute inset-y-0 right-6 left-[11.5rem] lg:-right-3 lg:left-[14.5rem]"
          items={names}
          label={t('choose')}
          panelId={PANEL_ID}
          selected={selected}
          onSelect={select}
        />
      </div>
      <div className="min-w-0 px-5 lg:pr-[clamp(1.25rem,4vw,4rem)] lg:pl-0">
        <Stage
          key={items[selected].id}
          codeOpen={codeOpen}
          specimen={items[selected]}
          onCodeToggle={setCodeOpen}
        />
      </div>
    </div>
  )
}
