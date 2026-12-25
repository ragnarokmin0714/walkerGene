import type { LedgerEntry } from './types'

/** 答案相同的一整塊：從哪天到哪天是真的、從哪天到哪天是這樣記的 */
export interface Block {
  since: number
  until: number
  known: number
  outdated: number
  amount: number
}

/** 照第 known 天的帳，第 since 天有多少 */
export const amountOn = (entries: readonly LedgerEntry[], since: number, known: number): number =>
  entries.reduce((sum, entry) => sum + (entry.since <= since && entry.known <= known ? entry.change : 0), 0)

const datesOf = (days: readonly number[]): number[] => [...new Set(days)].sort((a, b) => a - b)

/** 把整張圖切成答案相同的幾塊；左右相鄰而且答案一樣的併成一塊 */
export function blocksOf(entries: readonly LedgerEntry[], days: number) {
  const sinceDates = datesOf(entries.map(({ since }) => since))
  const knownDates = datesOf(entries.map(({ known }) => known))
  const blocks: Block[] = []

  knownDates.forEach((known, row) => {
    const outdated = knownDates[row + 1] ?? days

    sinceDates.forEach((since, column) => {
      const until = sinceDates[column + 1] ?? days
      const amount = amountOn(entries, since, known)
      const previous = blocks[blocks.length - 1]

      if (column && previous.amount === amount) previous.until = until
      else blocks.push({ since, until, known, outdated, amount })
    })
  })

  return { blocks, sinceDates, knownDates }
}
