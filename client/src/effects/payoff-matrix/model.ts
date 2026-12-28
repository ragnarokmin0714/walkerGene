import { clamp, normalCdf } from '../core/math'
import type { Random } from '../core/random'

/** 七個可能的結局：離現在的平均價幾個標準差 */
export const LEVELS = [-1.5, -1, -0.5, 0, 0.5, 1, 1.5] as const

/** 說好的價格都落在兩個結局中間，不會剛好打平 */
const STRIKES = [-1.25, -0.75, -0.25, 0.25, 0.75, 1.25] as const
/** 一列最多同時押幾注 */
const MOST = 5
/** 游標最遠走到哪裡 */
const LIMIT = 1.7

/** 押一注：最後停在 strike 的哪一邊。猜對拿回 size，猜錯什麼都沒有；paid 是先付的錢 */
export interface Bet {
  strike: number
  /** 1 是押在上面，-1 是押在下面 */
  side: 1 | -1
  size: number
  paid: number
}

/** 照現在的位置，押這一注大概有幾成機會猜對；要先付的錢就照這個比例 */
export const chanceOf = (now: number, strike: number, side: 1 | -1): number => normalCdf(side * (now - strike))

/** 停在 level 的時候，這些注總共賺或賠多少 */
export const payoff = (bets: readonly Bet[], level: number): number =>
  bets.reduce((sum, { strike, side, size, paid }) => sum + (side * (level - strike) > 0 ? size : 0) - paid, 0)

export interface Book {
  bets: Bet[]
  /** 現在的位置，單位是標準差 */
  now: number
  /** 剛押了一注之後過了幾秒 */
  fresh: number
  drift: number
}

/** 離 value 最近的結局是第幾個 */
export const nearest = (value: number): number =>
  clamp(Math.round((value - LEVELS[0]) / 0.5), 0, LEVELS.length - 1)

/** 幾列各押各的；每隔一下就有一列加一注，太多就先收掉最早的 */
export function createBooks(random: Random, count: number) {
  const books = Array.from({ length: count }, (): Book => ({ bets: [], now: random.range(-0.8, 0.8), fresh: 9, drift: 0 }))

  const place = (book: Book) => {
    const strike = random.pick(STRIKES)
    const side = random.next() < 0.5 ? 1 : -1

    const size = Math.round(random.range(4, 24)) * 10

    // 付整數的錢，每一格和合計才加得起來
    book.bets.push({ strike, side, size, paid: Math.round(size * chanceOf(book.now, strike, side)) })
    if (book.bets.length > MOST) book.bets.shift()
    book.fresh = 0
  }

  for (const book of books) {
    for (let i = 0; i < 3; i++) place(book)
    book.fresh = 9
  }

  return {
    books,
    place: () => place(random.pick(books)),
    /** 位置隨機走動，走遠了會被拉回來 */
    advance: (dt: number, sway: number) => {
      for (const book of books) {
        book.fresh += dt
        book.drift += random.gauss() * Math.sqrt(dt) * 0.9 - book.drift * dt * 1.5
        book.now = clamp(book.now + (book.drift * sway - book.now * 0.35) * dt, -LIMIT, LIMIT)
      }
    },
  }
}
