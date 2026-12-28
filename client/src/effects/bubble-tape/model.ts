import { clamp } from '../core/math'
import type { Random } from '../core/random'

/** 圖上看得到幾筆 */
export const SHOWN = 64
/** 價格分成幾層來數量 */
export const FLOORS = 26

const LEAST = 6
const MOST = 700

export interface Trade {
  id: number
  isBuy: boolean
  size: number
  price: number
}

/** 照數量加權的平均價 */
export function weightedPrice(trades: readonly Trade[]): number {
  let [value, amount] = [0, 0]

  for (const { price, size } of trades) {
    value += price * size
    amount += size
  }

  return amount ? value / amount : 0
}

/** 每一層價格上買和賣各有多少 */
export function profile(trades: readonly Trade[], low: number, high: number): { buy: number[], sell: number[] } {
  const floors = { buy: Array<number>(FLOORS).fill(0), sell: Array<number>(FLOORS).fill(0) }

  for (const { price, size, isBuy } of trades) {
    const floor = clamp(Math.floor((price - low) / (high - low || 1) * FLOORS), 0, FLOORS - 1)

    floors[isBuy ? 'buy' : 'sell'][floor] += size
  }

  return floors
}

/** 一筆一筆的成交：小的很多、大的很少，越大筆越會推動價格 */
export function createTape(random: Random, bulk: number) {
  const trades: Trade[] = []
  let price = 50
  let mood = 0
  let id = 0

  const next = () => {
    mood = mood * 0.96 + random.gauss() * 0.12

    const isBuy = random.next() < clamp(0.5 + mood * 0.45, 0.12, 0.88)
    const size = Math.round(Math.min(MOST, LEAST / (1 - random.next()) ** (0.75 + clamp(bulk) * 0.75)))

    price += (isBuy ? 1 : -1) * 0.055 * Math.sqrt(size) + random.gauss() * 0.12 + (50 - price) * 0.012
    trades.push({ id: ++id, isBuy, size, price })
    if (trades.length > SHOWN) trades.shift()
  }

  return { trades, next }
}
