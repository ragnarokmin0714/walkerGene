import type { BlockColumn } from './types'

/** 一塊幾秒掉完；一根最少、最多花幾秒疊好 */
const BLOCK_SECONDS = 0.06
const LEAST = 0.3
const MOST = 2.4

/** 一開始先跳過前面，只剩最後這幾根沒疊，畫面才不會是空的 */
const START = 11

/** 疊好之後往右推的時間，以及全部疊完停多久 */
export const SLIDE = 0.35

const REST = 3

export const totalOf = ({ blocks }: BlockColumn): number => blocks.reduce((sum, count) => sum + count, 0)

const fillSeconds = (column: BlockColumn): number => Math.min(MOST, Math.max(LEAST, totalOf(column) * BLOCK_SECONDS))

export interface Moment {
  /** 正在疊第幾根；一直往上數，超過就從頭再來 */
  turn: number
  /** 疊了幾成 */
  filled: number
  /** 往右推了幾成 */
  pushed: number
}

/**
 * 第 turn 根是哪一根；每一輪的最前面空一格，頭尾才不會接在一起。
 * 空格回傳 null。
 */
export const columnAt = (columns: readonly BlockColumn[], turn: number): number | null => {
  const place = turn % (columns.length + 1)

  return turn < 0 || !place ? null : place - 1
}

/** 時間往前走；一根疊好、推開，再換下一根 */
export function createTimeline(columns: readonly BlockColumn[]) {
  let turn = Math.max(1, columns.length - START)
  let elapsed = 0

  const lengths = () => {
    const at = columnAt(columns, turn)
    const fill = at === null ? 0 : fillSeconds(columns[at])

    return { fill, rest: at === columns.length - 1 ? REST : 0 }
  }

  return {
    advance: (dt: number) => {
      elapsed += dt

      for (let { fill, rest } = lengths(); elapsed > fill + rest + SLIDE; { fill, rest } = lengths()) {
        elapsed -= fill + rest + SLIDE
        turn++
      }
    },
    at: (): Moment => {
      const { fill, rest } = lengths()

      return {
        turn,
        filled: fill ? Math.min(1, elapsed / fill) : 1,
        pushed: Math.max(0, elapsed - fill - rest) / SLIDE,
      }
    },
  }
}
