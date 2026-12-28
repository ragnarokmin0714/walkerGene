import { WORKS } from '@/content/works'
import type { BlockStreamParams, BlockTag } from '@/effects/block-stream/types'
import { fill } from '@/effects/core/text'
import type { FiberGroup } from '@/effects/fiber-torus/types'
import type { Star } from '@/effects/shared-stars/types'
import { monthDay } from '@/lib/date'
import { whole } from '@/lib/number'
import { SERIES_COLORS } from '@/lib/series'
import { findStats, PROJECTS, sum, totalLines, WEEKS } from '@/lib/stats'

/** 館裡七個專案的統計，換成幾件特效要的樣子 */

const colorOf = (index: number): string => SERIES_COLORS[index % SERIES_COLORS.length]

/** 纖維環：一根纖維是一百行程式，一根針是一個測試 */
const LINES_PER_FIBER = 100

export const fibersOf = (note: string): FiberGroup[] => PROJECTS.map((project, i) => ({
  name: project.slug,
  color: colorOf(i),
  fibers: Math.max(1, Math.round(totalLines(project) / LINES_PER_FIBER)),
  pins: project.tests,
  note: fill(note, { count: whole(totalLines(project)) }),
  result: project.latest ?? undefined,
}))

/** 共用星圖：媒材，加上寫了一百行以上的語言 */
const ENOUGH = 100

export const STARS: readonly Star[] = WORKS.map(({ slug, medium }) => {
  const lines = Object.entries(findStats(slug)?.lines ?? {})

  return { name: slug, parts: [...new Set([...medium, ...lines.filter(([, count = 0]) => count >= ENOUGH).map(([name]) => name)])] }
})

/** 疊塊河：一根是一週，一塊是五次提交 */
export const BLOCK_SIZE = 5

/** 每個專案最忙的那一週 */
const busiest = PROJECTS.flatMap(({ slug, weekly }, layer): BlockTag[] => {
  const most = Math.max(...weekly)

  return most ? [{ column: weekly.indexOf(most), layer, text: `${slug} ${most}` }] : []
})

export const BLOCKS: Pick<BlockStreamParams, 'layers' | 'columns' | 'tags'> = {
  layers: PROJECTS.map(({ slug }, i) => ({ name: slug, color: colorOf(i) })),
  columns: WEEKS.map((week, i) => {
    const total = sum(PROJECTS.map(({ weekly }) => weekly[i]))

    return {
      name: monthDay(week),
      blocks: PROJECTS.map(({ weekly }) => Math.ceil(weekly[i] / BLOCK_SIZE)),
      note: total ? String(total) : undefined,
    }
  }),
  tags: busiest.sort((a, b) => a.column - b.column),
}
