'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useState } from 'react'
import { Drawing } from '@/components/media/Drawing'
import { AGENTS, type Agent } from '@/content/chaser'
import { cn } from '@/lib/utils'
import { Field, Panel, Rules } from './Tech'

const PORTRAIT = [500, 600] as const
const INCEPTION = 'JULY 31 2018'

/** 塗黑的學號 */
function Redacted() {
  const t = useTranslations('chaser')

  return (
    <span className="mt-[0.1em] mb-[0.4em] block h-[1em] w-[7em] max-w-full bg-[#0b1114]">
      <span className="sr-only">{t('redacted')}</span>
    </span>
  )
}

/** 一位特務的四欄資料 */
function Details({ agent, className }: { agent: Agent, className?: string }) {
  const t = useTranslations('chaser')
  const locale = useLocale()

  return (
    <>
      <Field className={className} label="ID"><Redacted /></Field>
      <Field className={className} label="NAME">{t('agent', { code: agent.code })}</Field>
      <Field className={className} label="INCEPT DATE" tech>{INCEPTION}</Field>
      <Field className={className} label="RESPONSIBLE">{agent.duty[locale]}</Field>
    </>
  )
}

interface AgentButtonProps {
  agent: Agent
  selected: boolean
  onSelect: (agent: Agent) => void
}

/** 下面一排的頭像 */
function AgentButton({ agent, selected, onSelect }: AgentButtonProps) {
  const t = useTranslations('chaser')

  return (
    <button
      aria-pressed={selected}
      className={cn('chaser-panel block w-full cursor-pointer', selected && 'chaser-corners')}
      type="button"
      onClick={() => onSelect(agent)}
    >
      {/* 只取臉的部分：放大後把四周裁掉 */}
      <span className="block aspect-square overflow-hidden">
        <Drawing
          alt=""
          className="-mt-[21%] -ml-[36%] h-auto w-[172%] max-w-none"
          name={`chaser/agent-${agent.code.toLowerCase()}`}
          size={PORTRAIT}
        />
      </span>
      <span className="block py-[5px] text-(length:--fz-4) leading-normal whitespace-nowrap text-white/80 [&:lang(en)]:text-sm">
        {t('agent', { code: agent.code })}
      </span>
    </button>
  )
}

/** 平板和電腦：點下面的頭像，上面換成那個人的檔案 */
export function AgentDesk() {
  const t = useTranslations('chaser')
  const [selected, setSelected] = useState(AGENTS[0])
  const portrait = `chaser/agent-${selected.code.toLowerCase()}`

  return (
    <div className="grid grid-cols-1 gap-2.5 max-md:hidden">
      <div className="chaser-panel relative p-2.5">
        <Rules sides={['left', 'right']} />
        <div aria-live="polite" className="chaser-panel-flat relative flex items-center py-2.5">
          <Rules sides={['top', 'bottom']} />
          <div className="chaser-corners m-2.5 min-w-0 basis-1/2">
            <Drawing
              key={selected.code}
              alt={t('portrait', { code: selected.code })}
              className="h-auto w-full"
              name={portrait}
              size={PORTRAIT}
              eager
            />
          </div>
          <dl className="min-w-0 basis-1/2 p-2.5">
            <Details agent={selected} className="not-first:pt-5" />
          </dl>
        </div>
      </div>
      <Panel title="TEAM CHASER">
        <ul className="flex justify-center">
          {AGENTS.map((agent) => (
            <li key={agent.code} className="mx-[2%] my-2.5 w-[100px] min-w-0">
              <AgentButton agent={agent} selected={agent === selected} onSelect={setSelected} />
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  )
}

/** 手機：七張檔案卡由上往下排 */
export function AgentCards() {
  const t = useTranslations('chaser')

  return (
    <Panel className="md:hidden" title="TEAM CHASER">
      <ul className="chaser-panel grid gap-2.5 px-5 pt-5 pb-5">
        {AGENTS.map((agent) => (
          <li key={agent.code} className="chaser-corners chaser-panel-flat pb-5">
            <Drawing
              alt={t('portrait', { code: agent.code })}
              className="h-auto w-full"
              name={`chaser/agent-${agent.code.toLowerCase()}`}
              size={PORTRAIT}
            />
            <dl className="px-5">
              <Details agent={agent} className="px-0 pt-1 pb-0.5" />
            </dl>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
