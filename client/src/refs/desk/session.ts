import type { Candle } from '@/effects/candles/types'
import { createRandom, type Random } from '@/effects/core/random'

/** 一天的模擬交易：每一步是一分鐘，走滿十二小時就重新開始。數字全部是編的 */

export const MINUTES = 720

const SHOWN = 60
const LOGGED = 8
/** 猜得多有把握才出手 */
const GATE = 0.52

export interface Trade {
  at: string
  isUp: boolean
  gross: number
  total: number
}

export interface Session {
  minute: number
  candles: Candle[]
  /** 每一分鐘結束時一共賺賠多少 */
  totals: number[]
  trades: Trade[]
  won: number
  lost: number
  passed: number
  /** 這一步猜會漲的機率 */
  chance: number
  peak: number
  drop: number
}

export const clock = (minute: number): string => {
  const at = 12 * 60 + minute

  return `${String(Math.floor(at / 60) % 24).padStart(2, '0')}:${String(at % 60).padStart(2, '0')}:30`
}

/** 一根接一根的蠟燭；起伏有時大有時小，會連著好一陣子 */
function createPrices(random: Random) {
  let price = 121440
  let swing = 40

  return (): Candle => {
    swing = Math.min(260, Math.max(18, swing * Math.exp(random.gauss() * 0.16)))

    const open = price
    const close = open + random.gauss() * swing
    const high = Math.max(open, close) + Math.abs(random.gauss()) * swing * 0.4
    const low = Math.min(open, close) - Math.abs(random.gauss()) * swing * 0.4

    price = close

    return { open, close, high, low, volume: swing * random.range(0.5, 1.5) }
  }
}

/** 照上一步的猜測結算這一分鐘；把握不夠就不出手 */
function settle(session: Session, candle: Candle, size: number): void {
  const { chance, totals } = session
  const isUp = chance >= 0.5
  const before = totals[totals.length - 1]

  if (Math.max(chance, 1 - chance) < GATE) {
    session.passed++
    totals.push(before)

    return
  }

  const gross = (candle.close - candle.open) * (isUp ? 1 : -1) * size
  const total = before + gross

  if (gross > 0) session.won++
  else session.lost++
  totals.push(total)
  session.trades = [{ at: clock(session.minute), isUp, gross, total }, ...session.trades].slice(0, LOGGED)
  session.peak = Math.max(session.peak, total)
  session.drop = Math.max(session.drop, session.peak - total)
}

/** 每呼叫一次走一分鐘：先結算，再猜下一分鐘 */
export function createSession(seed: number, size: number): () => Session {
  const random = createRandom(seed)
  const nextCandle = createPrices(random)
  const begin = (): Session => ({
    minute: 0,
    candles: Array.from({ length: SHOWN }, nextCandle),
    totals: [0],
    trades: [],
    won: 0,
    lost: 0,
    passed: 0,
    chance: 0.5,
    peak: 0,
    drop: 0,
  })
  let session = begin()

  return () => {
    if (session.minute >= MINUTES) session = begin()

    const candle = nextCandle()

    session.minute++
    settle(session, candle, size)
    session.candles = [...session.candles.slice(1), candle]
    session.chance = Math.min(0.62, Math.max(0.38, 0.5 + random.gauss() * 0.05))

    return session
  }
}
