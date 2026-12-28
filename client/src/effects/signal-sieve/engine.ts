import { createDeskPen, WARM } from '../core/desk'
import { clamp } from '../core/math'
import { translucent, type Pen } from '../core/pen'
import { createRandom } from '../core/random'
import { READOUT } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { createSignals, LOOKS_GOOD, type Signal } from './model'
import type { SignalSieveParams } from './types'

const WIDTH = READOUT[0]
const COLUMNS = 34
const ROWS = 9
const PITCH = WIDTH / COLUMNS
/** 兩片格子的上緣 */
const TOPS = [15, 122] as const
/** 掃一遍幾秒，每批資料掃幾遍 */
const SWEEP = 3.2
const PASSES = 3
/** 掃描的亮帶有幾欄寬 */
const BEAM = 5
/** 混了幾個真的有用的 */
const REAL_SHARE = 0.12

const colorOf = ({ chance, isKept }: Signal): string => {
  if (isKept) return WARM.green

  return chance < LOOKS_GOOD ? '#b45f1e' : '#ffffff'
}

/** 一片格子；掃過的才看得出結果，回傳目前留下幾個、幾個只是看起來像 */
function drawGrid(pen: Pen, signals: readonly Signal[], top: number, beam: number, seen: number) {
  let [kept, lucky] = [0, 0]

  signals.forEach((signal, i) => {
    const column = Math.floor(i / ROWS)
    const [x, y] = [column * PITCH, top + i % ROWS * PITCH]
    const isSeen = column < seen
    const isPlain = signal.chance >= LOOKS_GOOD
    const color = isSeen ? colorOf(signal) : '#ffffff'

    if (isSeen && signal.isKept) kept++
    else if (isSeen && !isPlain) lucky++

    const behind = beam - column
    const light = behind >= 0 && behind < BEAM ? 1 - behind / BEAM : 0
    const base = isPlain || !isSeen ? 0.1 + (1 - signal.chance) * 0.13 : 1

    if (isSeen && signal.isKept) pen.glow(x + PITCH / 2, y + PITCH / 2, PITCH, WARM.green, 0.35)
    pen.rect(x + 0.8, y + 0.8, PITCH - 1.6, PITCH - 1.6, translucent(color, base))
    if (light) pen.rect(x + 0.8, y + 0.8, PITCH - 1.6, PITCH - 1.6, `rgba(255,255,255,${0.55 * light})`)
  })

  return { kept, lucky }
}

export default defineSketch<SignalSieveParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 4)
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const strength = clamp(initial.gain ?? 3.6, 1, 6)
  const prepare = () => [0, REAL_SHARE].map((share) => createSignals(random, COLUMNS * ROWS, share, strength))
  let grids = prepare()
  let time = 0

  return {
    design: READOUT,
    settle: 4,
    frame: (_, dt) => {
      const { speed = 1, labels = {} } = params()

      time += dt * speed

      if (time > SWEEP * PASSES) {
        time = 0
        grids = prepare()
      }

      const beam = time / SWEEP % 1 * (COLUMNS + BEAM)
      const seen = time > SWEEP ? COLUMNS : beam
      const [empty, mixed] = grids.map((signals, i) => drawGrid(pen, signals, TOPS[i], beam, seen))

      for (const [title, { kept }, top] of [[labels.empty, empty, TOPS[0]], [labels.mixed, mixed, TOPS[1]]] as const) {
        if (title) pen.text(title, 0, top - 6, { color: WARM.dim })
        if (!labels.kept) continue

        pen.text(fill(labels.kept, { count: kept }), WIDTH, top - 6, {
          color: kept ? WARM.green : WARM.red, align: 'right', weight: 800,
        })
      }

      if (labels.lucky) pen.text(fill(labels.lucky, { count: empty.lucky + mixed.lucky }), 0, 229, { color: WARM.orange })
    },
  }
})
