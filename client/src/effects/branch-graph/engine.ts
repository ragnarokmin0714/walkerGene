import { lengthOf, walk } from '../core/path'
import { createPen, type Pen } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createTicker } from '../core/ticker'
import type { BranchCommit, BranchGraphParams } from './types'
import type { Point } from '../core/types'

/** 第一列的位置與每列的高度 */
const ROW = { first: 13.4, pitch: 12.6 }
/** 主線與三條分支的位置、顏色 */
const LANE_X = [12, 25, 38, 51]
const LANE_COLOR = ['#c9ccd6', '#4dd8ea', '#a78bfa', '#ffd24d']
const MAIN_LINE = '#777b88'
const WHITE = '#fff'
/** 清單從這裡開始，後面放得下四十個英文字 */
const LIST = { x: 57, width: 249 }
/** 光點每秒走多遠 */
const PACE = 42
/** 每隔幾秒往新的一筆移動 */
const STEP = 0.8
const LANES: readonly number[] = [0, 0, 0, 0, 0, 0, 3, 3, 0, 2, 2, 0, 1, 1, 1, 0]

const rowY = (row: number): number => ROW.first + row * ROW.pitch

/** 一條線由新到舊經過的點：從併回主線的那一筆，沿著分支往下，回到最舊的一筆 */
function railOf(commits: readonly BranchCommit[], lane: number): Point[] {
  const root = commits.length - 1
  const newest = commits.findIndex((commit) => commit.lane === lane)

  if (!lane) return [[LANE_X[0], rowY(0)], [LANE_X[0], rowY(root)]]

  return [
    [LANE_X[0], rowY(newest - 1)], [LANE_X[lane], rowY(newest)], [LANE_X[lane], rowY(root - 1)], [LANE_X[0], rowY(root)],
  ]
}

/** 分支的線，加上一個由舊往新走的光點 */
function drawRail(pen: Pen, points: readonly Point[], lane: number, time: number) {
  const total = lengthOf(points)
  const [x, y] = walk(points, total - (time * PACE + lane * 60) % total)

  pen.poly(points, lane ? LANE_COLOR[lane] : MAIN_LINE, lane ? 1.9 : 1.6)
  pen.rect(x - 2, y - 4, 4, 8, WHITE)
}

export default defineSketch<BranchGraphParams>(({ ctx, env, initial, params }) => {
  const { seed = 5, commits = LANES.map((lane): BranchCommit => ({ lane })) } = initial
  const random = createRandom(seed)
  const pen = createPen(ctx, { font: env.fonts.mono, size: 8.8, color: '#c9ccd6', glow: [[0.18, 'b3'], [0.45, '38']] })
  const ids = commits.map(() => Array.from({ length: 7 }, () => random.index(16).toString(16)).join(''))
  const rails = [...new Set(commits.map(({ lane }) => lane))].sort()
    .map((lane) => ({ lane, points: railOf(commits, lane) }))
  const isListed = commits.some(({ title }) => title)
  let time = 0
  let current = Math.min(4, commits.length - 1)
  const advance = createTicker(STEP, () => {
    current = (current + commits.length - 1) % commits.length
  })

  /** 併回主線的那一筆比較亮 */
  const drawRow = ({ lane, title = '' }: BranchCommit, row: number) => {
    const y = rowY(row)
    const isMerge = !lane && (commits[row + 1]?.lane ?? 0) > 0

    if (row === current) pen.rect(LIST.x, y - ROW.pitch / 2, LIST.width, ROW.pitch, '#33353f')
    pen.text(ids[row], LIST.x + 6, y + 3, { color: '#7d8190' })
    pen.text(title, LIST.x + 52, y + 3, isMerge ? { color: WHITE, weight: 700 } : {})
  }

  return {
    design: [isListed ? LIST.x + LIST.width : 60, rowY(commits.length) - 1],
    frame: (_, dt) => {
      const step = dt * (params().speed ?? 1)

      time += step
      advance(step)
      if (isListed) commits.forEach(drawRow)
      for (const { lane, points } of rails) drawRail(pen, points, lane, time)

      commits.forEach(({ lane }, row) => {
        const size = row === current ? 4 : 3

        pen.rect(LANE_X[lane] - size, rowY(row) - size, size * 2, size * 2, lane ? LANE_COLOR[lane] : WHITE)
      })
    },
  }
})
