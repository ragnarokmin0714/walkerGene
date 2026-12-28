import { clamp, wave } from '../core/math'
import { createPaperPen, PAPER } from '../core/paper'
import { createRandom, type Random } from '../core/random'
import { defineSketch } from '../core/sketch'
import type { SampleTracesParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [360, 220] as const
/** 左邊留給名字的寬度 */
const NAMES = 76
const SAMPLES = 150
/** 量完一張紙幾秒 */
const SWEEP = 6.5
const MAX_ROWS = 5
/** 筆尖附近這麼寬會拖出殘影 */
const SMEAR = 26

interface Row {
  values: number[]
  phase: number
  pace: number
  /** 每一點手抖的方向，固定下來線才不會一直跳 */
  shake: number[]
}

const createRow = (random: Random): Row => ({
  values: Array.from({ length: SAMPLES }, () => 0),
  phase: random.range(0, 90),
  pace: random.range(0.09, 0.17),
  shake: Array.from({ length: SAMPLES }, random.gauss),
})

/** 像用鋼筆畫在紙上的紀錄：筆一路往右，新的線蓋掉上一輪的線 */
export default defineSketch<SampleTracesParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 6)
  const pen = createPaperPen(ctx, env.fonts)
  const rows = Array.from({ length: clamp(initial.names?.length ?? 3, 1, MAX_ROWS) }, () => createRow(random))
  const pitch = DESIGN[1] / rows.length
  const left = initial.names?.length ? NAMES : 0
  let written = 0

  const write = () => {
    for (const row of rows) row.values[written % SAMPLES] = wave(written * row.pace, row.phase)
    written++
  }

  for (let i = 0; i < SAMPLES; i++) write()

  let time = 0

  const drawRow = (row: Row, index: number, noise: number, tip: number) => {
    const middle = (index + 0.5) * pitch
    const at = (i: number): Point => [
      left + i / (SAMPLES - 1) * (DESIGN[0] - left), middle - row.values[i] * pitch * 0.36 + row.shake[i] * noise * 2.6,
    ]
    const points = row.values.map((_, i) => at(i))
    const [x, y] = points[tip]

    pen.line([left, middle], [DESIGN[0], middle], 'rgba(23,20,15,.12)', 1)
    // 上一輪留下來的比較淡
    if (tip < SAMPLES - 3) pen.poly(points.slice(tip + 3), PAPER.faint, 1.3)
    if (tip > 0) pen.poly(points.slice(0, tip + 1), PAPER.ink, 1.7)
    pen.clip([x - SMEAR, middle - pitch / 2, SMEAR, pitch], () => {
      for (const shift of [2.5, 5, 7.5]) {
        pen.poly(points.map(([px, py]): Point => [px - shift, py + shift * 0.35]), 'rgba(23,20,15,.16)', 1.3)
      }
    })
    pen.line([x, middle - pitch * 0.4], [x, middle + pitch * 0.4], PAPER.ink, 1)
    pen.disc(x, y, 2.4, PAPER.ink)
  }

  return {
    design: DESIGN,
    settle: 3,
    frame: (_, dt) => {
      const { speed = 1, noise = 0.25, names = [] } = params()

      time += dt * speed

      while (written - SAMPLES < time / SWEEP * SAMPLES) write()

      rows.forEach((row, i) => {
        if (names[i]) pen.text(names[i], 0, (i + 0.5) * pitch - 6, { size: 10.4, weight: 800 })
        drawRow(row, i, noise, (written - 1) % SAMPLES)
      })
    },
  }
})
