import { smooth } from '../core/math'
import { accumulate } from '../core/series'
import type { Random } from '../core/random'

export const PAST = 60
export const FUTURE = 44
export const PATHS = 72

/** 一則消息對預測的影響 */
export interface Turn {
  /** 消息生效後一共推高或壓低多少 */
  push: number
  /** 不確定的程度變成幾倍 */
  width: number
}

export const TURNS = {
  calm: { push: 0, width: 1 },
  good: { push: 30, width: 0.85 },
  bad: { push: -34, width: 1.35 },
} as const satisfies Record<string, Turn>

export interface Outlook {
  past: readonly number[]
  /** 每一條可能的路，相對於「現在」；由最後最高排到最低 */
  paths: readonly (readonly number[])[]
}

export function createOutlook(random: Random): Outlook {
  const walk = accumulate(Array.from({ length: PAST }, () => random.gauss() * 1.7))
  // 每一條的隨機程度都一樣，換消息時同一條路只是跟著轉彎
  const paths = Array.from({ length: PATHS }, () => accumulate(Array.from({ length: FUTURE }, () => random.gauss() * 2.1)))
    .sort((a, b) => b[FUTURE - 1] - a[FUTURE - 1])

  return { past: walk.map((value) => 100 + value - walk[PAST - 1]), paths }
}

/** 消息不是馬上見效：前幾天還沒感覺，接著轉彎，最後走平 */
export const bend = (step: number, { push }: Turn): number =>
  push * smooth(Math.min(1, Math.max(0, (step - 3) / (FUTURE * 0.45))))

/** 某一條路第 step 步的位置；沒有消息時就是原來的隨機走法 */
export const placeOf = (path: readonly number[], step: number, turn: Turn, spread: number): number =>
  100 + path[step] * turn.width * spread + bend(step, turn)
