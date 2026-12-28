'use client'

import { useLocale } from 'next-intl'
import { useMemo } from 'react'
import { NeuralSphere } from '@/effects/neural-sphere'
import type { NeuralSphereParams } from '@/effects/neural-sphere/types'
import { PixelNumber } from '@/effects/pixel-number'
import type { PixelNumberParams } from '@/effects/pixel-number/types'
import { whole } from '@/lib/number'

interface TotalsProps {
  lines: number
  commits: number
  /** 主數字旁邊的次要數字 */
  figures: readonly { label: string, value: number }[]
  text: { lines: string, linesLabel: string, sphere: string }
}

const SPHERE_FIT = { inset: 0, x: 0.44, y: 0.44 }

/** 數據室的主展品：總行數，以及由提交組成的球——球上的每個點是一次提交 */
export function Totals({ lines, commits, figures, text }: TotalsProps) {
  const locale = useLocale()
  const number = useMemo<PixelNumberParams>(() => ({
    value: lines,
    format: whole,
    maxScale: 9,
  }), [lines])
  const sphere = useMemo<NeuralSphereParams>(() => ({ nodes: commits, fit: SPHERE_FIT }), [commits])

  return (
    <div className="dark grid items-center gap-x-12 gap-y-8 text-foreground lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="grid gap-8">
        <div>
          <p className="text-muted-foreground">{text.lines}</p>
          <PixelNumber
            className="aspect-[4.1/1] h-auto w-full max-w-[42rem]"
            fallback={<p className="font-heading text-7xl">{lines.toLocaleString(locale)}</p>}
            label={text.linesLabel}
            params={number}
          />
        </div>
        <dl className="flex flex-wrap gap-x-12 gap-y-4">
          {figures.map(({ label, value }) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-3xl font-semibold">{value.toLocaleString(locale)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <figure className="grid gap-2">
        <NeuralSphere className="aspect-square h-auto" label={text.sphere} params={sphere} />
        <figcaption aria-hidden="true" className="text-center text-sm text-muted-foreground">{text.sphere}</figcaption>
      </figure>
    </div>
  )
}
