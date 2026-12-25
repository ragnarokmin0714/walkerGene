import { clamp, mix } from '../core/math'
import { createTicker, warmUp } from '../core/ticker'
import type { Random } from '../core/random'

export const COLUMNS = 84
export const ROWS = 38
/** 臨界溫度：低於它，一整片人會自己選同一邊（Onsager 的精確解） */
export const CRITICAL = 2 / Math.log(1 + Math.SQRT2)

/** 溫度在中心上下擺動多少、擺多快 */
const SWING = { size: 0.4, pace: 0.0024 * 2.2 }
const STEP_SECONDS = 0.07
const WARM_UP = 260
/** 每 5 到 9 秒來一則消息，影響多大一圈 */
const NEWS = { first: 6, from: 5, to: 9, radius: 9 }

/** 中間那一排人，每隔一個取一個，畫成底下的長條；留幾步 */
export const STRIP = { columns: 104, rows: 34, row: 19 }

/** 每一步淡忘多少舊的統計 */
const FORGET = 0.86

export interface News {
  x: number
  y: number
  isSell: boolean
  /** 出現幾秒了 */
  age: number
}

/** 有 k 個鄰居買進時，自己也買的機會 */
export const chanceToBuy = (k: number, temperature: number): number => 1 / (1 + Math.exp(-2 * (2 * k - 4) / temperature))

/** 溫度固定時，人群最後會偏向同一邊多少 */
export const magnetisation = (temperature: number): number =>
  temperature >= CRITICAL ? 0 : (1 - Math.sinh(2 / temperature) ** -4) ** 0.125

/** 由「幾個鄰居買進時、自己買的比例」反推溫度（擬似然估計，牛頓法） */
function estimate(from: number, bought: Float64Array, asked: Float64Array): number {
  let inverse = 1 / from

  for (let i = 0; i < 4; i++) {
    let [slope, curve] = [0, 0]

    for (let k = 0; k < 5; k++) {
      const pull = 2 * (2 * k - 4)
      const chance = 1 / (1 + Math.exp(-inverse * pull))

      slope += pull * (bought[k] - asked[k] * chance)
      curve += pull * pull * asked[k] * chance * (1 - chance)
    }

    inverse = clamp(inverse + slope / curve, 0.2, 1.2)
  }

  return 1 / inverse
}

/** 一格一個人，看上下左右四個鄰居決定要買還是要賣（Ising 模型，熱浴更新） */
export function createCrowd(random: Random, heat: number) {
  const people = new Int8Array(COLUMNS * ROWS).map(() => random.next() < 0.5 ? 1 : -1)
  let phase = random.range(0, 100) * 2.2
  let untilNews = NEWS.first
  const model = {
    people,
    /** 剛改變主意的人會亮一下 */
    changed: new Float32Array(COLUMNS * ROWS),
    bought: new Float64Array(5),
    asked: new Float64Array(5),
    /** 由畫面反推出來的溫度 */
    temperature: 2.2,
    /** -1 是全部賣，1 是全部買 */
    lean: 0,
    leans: [] as number[],
    heats: [] as number[],
    strip: new Int8Array(STRIP.columns * STRIP.rows),
    news: null as News | null,
    steps: 0,
  }
  const at = (x: number, y: number) => people[(y + ROWS) % ROWS * COLUMNS + (x + COLUMNS) % COLUMNS]

  const decide = (x: number, y: number, chances: readonly number[]) => {
    const i = y * COLUMNS + x
    const k = (at(x + 1, y) + at(x - 1, y) + at(x, y + 1) + at(x, y - 1) + 4) / 2
    const next = random.next() < chances[k] ? 1 : -1

    model.asked[k]++
    if (next > 0) model.bought[k]++
    if (next === people[i]) return

    people[i] = next
    model.changed[i] = 1
  }

  /** 像棋盤一樣先更新黑格、再更新白格，相鄰的人才不會同時改變 */
  const sweep = (temperature: number) => {
    const chances = Array.from({ length: 5 }, (_, k) => chanceToBuy(k, temperature))

    for (let k = 0; k < 5; k++) {
      model.bought[k] *= FORGET
      model.asked[k] *= FORGET
    }

    for (let color = 0; color < 2; color++) {
      for (let y = 0; y < ROWS; y++) {
        for (let x = (y + color) & 1; x < COLUMNS; x += 2) decide(x, y, chances)
      }
    }
  }

  /** 消息出現的地方，一圈人立刻選同一邊；專挑和現在相反的方向 */
  const announce = () => {
    const { lean } = model
    const isSell = lean > 0.1 || (lean > -0.1 && random.next() < 0.5)
    const [x, y] = [Math.floor(random.range(12, COLUMNS - 27)), Math.floor(random.range(8, ROWS - 8))]

    model.news = { x, y, isSell, age: 0 }
    people.forEach((_, i) => {
      if (Math.hypot(i % COLUMNS - x, Math.floor(i / COLUMNS) - y) >= NEWS.radius) return

      people[i] = isSell ? -1 : 1
      model.changed[i] = 1
    })
  }

  const record = () => {
    model.lean = people.reduce((sum, side) => sum + side, 0) / people.length
    model.leans.push(model.lean)
    model.heats.push(model.temperature / CRITICAL)
    if (model.leans.length > STRIP.columns) for (const list of [model.leans, model.heats]) list.shift()

    model.strip.copyWithin(0, 1)

    for (let y = 0; y < STRIP.rows; y++) {
      model.strip[(y + 1) * STRIP.columns - 1] = people[STRIP.row * COLUMNS + y * 2]
    }
  }

  const step = () => {
    phase += SWING.pace

    const center = heat * CRITICAL

    sweep(mix(center - SWING.size, center + SWING.size, 0.5 - 0.5 * Math.cos(phase)))
    untilNews -= STEP_SECONDS

    if (untilNews < 0) {
      untilNews = random.range(NEWS.from, NEWS.to)
      announce()
    }

    model.temperature = estimate(model.temperature, model.bought, model.asked)
    record()
    for (let i = 0; i < model.changed.length; i++) model.changed[i] *= 0.82
    model.steps++
  }

  warmUp(WARM_UP, step)

  return { model, advance: createTicker(STEP_SECONDS, step) }
}
