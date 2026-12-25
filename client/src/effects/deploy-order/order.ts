import type { DeployFile } from './types'
import type { Point } from '../core/types'

export const BOX = { width: 120, height: 25 }

const ROW = { first: 10, pitch: 44 }
/** 一層只有一個放中間，有兩個就放左右 */
const MIDDLE = 111
const SIDES = [11, 210]

const isReady = ({ needs = [] }: DeployFile, done: ReadonlySet<number>): boolean => needs.every((need) => done.has(need))

/** 誰先誰後：每次拿第一個「需要的都有了」的；互相需要、永遠等不到的就不排 */
export function sortByNeeds(files: readonly DeployFile[]): number[] {
  const done = new Set<number>()

  for (let next = 0; next >= 0;) {
    next = files.findIndex((file, i) => !done.has(i) && isReady(file, done))
    if (next >= 0) done.add(next)
  }

  return [...done]
}

/** 每個檔案的位置；需要別人的，要排在那些人的下一層 */
export function place(files: readonly DeployFile[], order: readonly number[]): { spots: Point[], levels: number[] } {
  const levels = files.map(() => 0)

  for (const i of order) {
    levels[i] = Math.max(0, ...(files[i].needs ?? []).map((need) => levels[need] + 1))
  }

  const spots = files.map((_, i): Point => {
    const row = levels.flatMap((level, k) => (level === levels[i] ? k : []))

    return [row.length > 1 ? SIDES[row.indexOf(i)] ?? MIDDLE : MIDDLE, ROW.first + levels[i] * ROW.pitch]
  })

  return { spots, levels }
}

/** 最下面一層的下緣，說明文字從這裡開始 */
export const footOf = (levels: readonly number[]): number => (Math.max(...levels) + 1) * ROW.pitch + 1
