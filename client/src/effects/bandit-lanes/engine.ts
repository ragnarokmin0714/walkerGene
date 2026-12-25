import { clamp, ease, mix, perFrame, smooth } from '../core/math'
import { translucent } from '../core/pen'
import { createRandom } from '../core/random'
import { createReadoutPen, READOUT, TONE, type ReadoutPen } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { createBandit, type BanditModel } from './model'
import type { BanditLane, BanditLanesParams } from './types'
import type { Point } from '../core/types'

const LANES: readonly BanditLane[] = [
  { name: 'A', rate: 0.48 },
  { name: 'B', rate: 0.56 },
  { name: 'C', rate: 0.724 },
  { name: 'D', rate: 0.41 },
  { name: 'E', rate: 0.655 },
]
/** 五條路排在上面這一段；路多的時候擠一點 */
const FIELD = { first: 38, pitch: 27, span: 108 }
const AXIS = { x: 38, width: 197, low: 0.2, high: 0.95 }
const SHARE = { x: 240, width: 54 }
/** 光點飛到這裡，亮綠燈或紅燈 */
const GATE = 234
const REGRET = { base: 231, height: 52, width: 250 }
/** 四種做法的顏色；邊試邊學那一條畫粗一點 */
const RULES = ['#a9afc4', TONE.yellow, TONE.green, TONE.cyan] as const
const MAIN = 2
const FOLLOW = perFrame(0.15)
const WHITE = '#fff'

const toX = (rate: number): number => AXIS.x + AXIS.width * (rate - AXIS.low) / (AXIS.high - AXIS.low)

/** 對這條路的把握畫成一座山：試得越多，山越高越窄 */
function drawBelief(pen: ReadoutPen, [wins, losses]: readonly [number, number], y: number, isOn: boolean) {
  const height = clamp(Math.sqrt(wins + losses) * 1.35, 7, 26)
  const score = (x: number) => (wins - 1) * Math.log(x) + (losses - 1) * Math.log(1 - x)
  const top = score(clamp((wins - 0.99) / (wins + losses - 1.98), 0.02, 0.98))
  const hill: Point[] = []
  const fill = pen.ctx.createLinearGradient(0, y - height, 0, y)

  for (let x = AXIS.low; x <= AXIS.high + 0.001; x += 0.0125) hill.push([toX(x), y - height * Math.exp(score(x) - top)])
  fill.addColorStop(0, isOn ? 'rgba(63,220,134,.75)' : 'rgba(63,220,134,.38)')
  fill.addColorStop(1, 'rgba(63,220,134,.02)')
  pen.area([...hill, [AXIS.x + AXIS.width, y], [AXIS.x, y]], fill)
  pen.poly(hill, isOn ? '#7dffc0' : '#2ba569', isOn ? 2 : 1.2)
}

/** 選中的那一條：光點拖著尾巴飛到右邊，成功亮綠燈，失敗亮紅燈 */
function drawFlight(pen: ReadoutPen, { won, draws, pick }: BanditModel, y: number, progress: number) {
  const x = mix(toX(draws[pick]), GATE, smooth(progress))
  const color = won ? TONE.green : TONE.red

  for (let i = 0; i < 5; i++) {
    pen.disc(
      x - i * 5 * (1 - progress),
      y - 5 - Math.sin(Math.PI * progress) * 14 + i,
      2.4 - i * 0.4,
      translucent('#8dffc8', 1 - i * 0.18),
    )
  }

  pen.ring(GATE, y - 5, 5, color, 1.6)
  pen.disc(GATE, y - 5, 2.6, color)
}

/** 每條路一列：把握、真正的成功率、這次抽到的數字、分到幾成 */
function createLanes(pen: ReadoutPen, lanes: readonly BanditLane[]) {
  const pitch = Math.min(FIELD.pitch, FIELD.span / Math.max(1, lanes.length - 1))
  let shown: readonly (readonly [number, number])[] | null = null

  const follow = (beliefs: BanditModel['beliefs'], still: boolean, dt: number) => {
    const from = shown

    shown = from && !still
      ? beliefs.map(([wins, losses], i) => [ease(from[i][0], wins, dt, FOLLOW), ease(from[i][1], losses, dt, FOLLOW)] as const)
      : beliefs

    return shown
  }

  return (model: BanditModel, { still, dt, progress }: { still: boolean, dt: number, progress: number }) => {
    const beliefs = follow(model.beliefs, still, dt)

    lanes.forEach(({ name, rate }, i) => {
      const y = FIELD.first + i * pitch
      const isOn = i === model.pick
      const at = toX(rate)
      const share = model.shares[i]

      if (isOn) pen.rect(0, y - 20, 334, 25, 'rgba(63,220,134,.13)')
      drawBelief(pen, beliefs[i], y, isOn)
      pen.line([at, y - 15], [at, y + 1], WHITE, 1.8)
      pen.disc(toX(clamp(model.draws[i], AXIS.low, AXIS.high)), y - 2, isOn ? 4 : 1.8, isOn ? WHITE : TONE.yellow)
      pen.text(name, 4, y, { size: 9.2, color: isOn ? TONE.green : '#c3c8d8', weight: 600 })
      pen.rect(SHARE.x, y - 10, SHARE.width, 10, '#161827')
      pen.rect(SHARE.x, y - 10, SHARE.width * share, 10, TONE.green)
      pen.text(`${Math.round(share * 100)}%`, 332, y - 1, {
        size: 9.6, color: isOn ? TONE.green : TONE.text, align: 'right', weight: 600,
      })
      if (isOn) drawFlight(pen, model, y, progress)
    })
  }
}

/** 下面：四種做法累計少賺多少，越平越好 */
function drawRegrets(pen: ReadoutPen, { history, regrets }: BanditModel, names?: readonly string[]) {
  const records = [...history, regrets]
  const most = Math.max(20, regrets[0]) * 1.08

  RULES.forEach((color, rule) => {
    const line = records.map((record, i): Point => [
      i / Math.max(1, records.length - 1) * REGRET.width, REGRET.base - record[rule] / most * REGRET.height,
    ])
    const isMain = rule === MAIN

    if (isMain) pen.poly(line, 'rgba(63,220,134,.3)', 5)
    pen.poly(line, color, isMain ? 2.2 : 1.4)
    pen.disc(REGRET.width, line[line.length - 1][1], isMain ? 3.6 : 2.4, color)
    if (names) pen.text(names[rule], 332, 176 + rule * 16.6, { size: 8.6, color, align: 'right', weight: 600 })
  })
}

export default defineSketch<BanditLanesParams>(({ ctx, env, initial, params }) => {
  const { seed = 11, lanes = LANES } = initial
  const pen = createReadoutPen(ctx, env.fonts)
  const { model, advance } = createBandit(createRandom(seed), lanes.map(({ rate }) => rate))
  const drawLanes = createLanes(pen, lanes)

  return {
    design: READOUT,
    frame: ({ still }, dt) => {
      const { speed = 1, labels = {} } = params()
      const step = dt * speed
      const progress = advance(step)

      pen.note(labels.guesses, 4, 11)
      pen.note(labels.share, 334, 11, { align: 'right' })
      drawLanes(model, { still, dt: step, progress })
      if (labels.regret) pen.note(`${labels.regret} ${model.count}`, 4, 171)
      drawRegrets(pen, model, labels.rules)
    },
  }
})
