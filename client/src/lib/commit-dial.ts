import type { DialGroup } from '@/effects/tick-dial/types'
import { PROJECTS, sum } from './stats'

const COLORS = ['#7a0d28', '#e868e8', '#9a55e0', '#4d93bd', '#46b588', '#6e1410', '#3f8a1f']
const TICKS = 120
/** 再少也要看得到 */
const MIN_TICKS = 3
const total = sum(PROJECTS.map(({ commits }) => commits))

/** 刻度盤的內容：每個專案占的格數和提交次數成正比。特效室與團隊看板的數據室共用 */
export const COMMIT_DIAL: readonly DialGroup[] = PROJECTS.map(({ slug, commits }, i) => ({
  name: slug,
  value: commits,
  ticks: Math.max(MIN_TICKS, Math.round(commits / total * TICKS)),
  color: COLORS[i % COLORS.length],
}))
