import { average, createReturnStream } from '../core/series'
import type { Random } from '../core/random'

export const DAYS = 150
/** 一天切成四十八格，一格半小時 */
export const SLOTS = 48

export interface Wall {
  /** 每一格的起伏大小；一天接著一天排，平均大約是 1 */
  heat: Float32Array
  /** 每天結束時的價格 */
  price: readonly number[]
  /** 每天的漲跌，單位是 % */
  moves: readonly number[]
  /** 起伏最大的是哪一天 */
  worst: number
}

/** 一天之中的作息：清晨最安靜，下午到晚上最熱鬧 */
const rhythm = (slot: number): number => {
  const hour = slot / SLOTS * 24

  return 0.55 + 0.75 * Math.exp(-((hour - 9) ** 2) / 5) + 1.15 * Math.exp(-((hour - 15.5) ** 2) / 7)
}

/** 先決定每天有多亂，再照作息分給每一格；價格的漲跌用的是同一個「有多亂」 */
export function createWall(random: Random, jumps: number): Wall {
  const heat = new Float32Array(DAYS * SLOTS)
  const next = createReturnStream(random, 1)
  const wild: number[] = []
  let calm = 1

  for (let day = 0; day < DAYS; day++) {
    calm = 0.75 * calm + 0.25 * (0.55 + Math.abs(next()) * 0.6)

    const isBig = random.next() < jumps

    wild.push(calm * (isBig ? random.range(2.4, 4) : 1))
    // 大事不是從半夜開始的：先安靜，消息出來之後才整段變亮
    const from = isBig ? random.index(SLOTS / 2) : 0

    for (let slot = 0; slot < SLOTS; slot++) {
      const base = slot < from ? calm : wild[day]

      heat[day * SLOTS + slot] = base * rhythm(slot) * Math.exp(random.gauss() * 0.42 - 0.09)
    }
  }

  const moves = wild.map((size) => random.gauss() * size * 1.6)
  let level = 100
  const price = moves.map((move) => (level *= Math.exp(move / 100)))
  const totals = wild.map((_, day) => average(Array.from(heat.subarray(day * SLOTS, (day + 1) * SLOTS))))

  return { heat, price, moves, worst: totals.indexOf(Math.max(...totals)) }
}
