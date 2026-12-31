import type { Random } from '../core/random'

/** 一回合從哪一步開始、總共幾步；開始之前是已經走過的 */
export const [PAST, STEPS] = [12, 52]
export const PATHS = 240

export interface Round {
  /** 真的走出來的價格，每一步一個 */
  real: readonly number[]
  /** 收盤時要比的那條線 */
  strike: number
  /** 每一條假想的路，每一步各動多少 */
  moves: readonly (readonly number[])[]
}

/** 開一個新的回合，從 start 這個價格往下走 */
export function createRound(random: Random, start: number, spread: number, gap: number): Round {
  const move = () => random.gauss() * spread
  const real = [start]

  while (real.length < STEPS) real.push(real[real.length - 1] + move())

  return {
    real,
    // 線的距離跟著剩下的路能走多遠放大，機會才不會一開始就定了
    strike: real[PAST] + gap * spread * Math.sqrt(STEPS - PAST),
    moves: Array.from({ length: PATHS }, () => Array.from({ length: STEPS }, move)),
  }
}

/** 走到第 step 步時，剩下的每一步各在哪裡；第一個點就是現在的價格 */
export function outlook({ real, moves }: Round, step: number): number[][] {
  return moves.map((path) => {
    let price = real[step]

    return [price, ...path.slice(step + 1).map((move) => (price += move))]
  })
}

/** 有幾成的路收在線上面 */
export const chanceAbove = (paths: readonly (readonly number[])[], strike: number): number =>
  paths.filter((path) => path[path.length - 1] >= strike).length / paths.length
