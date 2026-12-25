import { clamp, smooth } from '../core/math'
import { createRandom } from '../core/random'

/** 一輪幾秒：先掃描，兩條方位線從 CLOSING 開始靠攏，LOCKED 之後停住，時間到再找下一個 */
const ROUND = 10
const CLOSING = 1.4
const LOCKED = 5.4
/** 方位盤上留著最近幾個找到的位置 */
const MEMORY = 4

export interface Source {
  /** 從正上方算起，往右是正的（徑度） */
  angle: number
  /** 0 在圓心，1 在圓周 */
  distance: number
}

export interface Hunt {
  source: Source
  /** 鎖定的程度，0 到 1 */
  lock: number
  /** 鎖定之後過了幾秒；還沒鎖定時是負的 */
  since: number
  found: readonly Source[]
}

/** 三格畫面看的是同一個訊號：回傳的函式每格推進一次，告訴它們找到什麼程度 */
export function createHunt(seed: number) {
  const random = createRandom(seed)
  const next = (): Source => ({ angle: random.range(-1.05, 1.05), distance: random.range(0.4, 0.84) })
  let source = next()
  let found: Source[] = []
  let clock = 0

  return (dt: number): Hunt => {
    clock += dt

    if (clock >= ROUND) {
      clock %= ROUND
      found = [source, ...found].slice(0, MEMORY)
      source = next()
    }

    return { source, found, since: clock - LOCKED, lock: smooth(clamp((clock - CLOSING) / (LOCKED - CLOSING))) }
  }
}
