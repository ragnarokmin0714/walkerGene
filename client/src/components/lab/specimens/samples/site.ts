import type { BranchCommit } from '@/effects/branch-graph/types'
import type { LinkCard } from '@/effects/card-links/types'
import type { ClassDiagramParams } from '@/effects/class-diagram/types'
import type { DeployFile } from '@/effects/deploy-order/types'
import type { QueryLine } from '@/effects/query-steps/types'
import type { ParadeLane } from '@/effects/robot-parade/types'
import type { RouterTarget, RouterTask } from '@/effects/task-router/types'
import type { LedgerEntry } from '@/effects/two-clocks/types'
import { monthDay } from '@/lib/date'
import { whole } from '@/lib/number'
import { SERIES_COLORS } from '@/lib/series'
import { PROJECTS, sum, WEEKS } from '@/lib/stats'

/** 用這座博物館自己的檔案與統計當範例的資料 */

/** 分支圖：照這座博物館蓋起來的順序，由新到舊 */
export const COMMITS: readonly BranchCommit[] = [
  { lane: 0, title: 'docs: explain how to add an effect' },
  { lane: 0, title: 'feat(lab): sort effects into groups' },
  { lane: 0, title: 'feat(i18n): add Japanese' },
  { lane: 0, title: 'perf: stop loops that are off screen' },
  { lane: 0, title: 'test: open every exhibit by its link' },
  { lane: 0, title: 'Merge branch \'spy-looks\'' },
  { lane: 3, title: 'feat: add the satellite look' },
  { lane: 3, title: 'feat: add the intercept look' },
  { lane: 0, title: 'Merge branch \'restored-works\'' },
  { lane: 2, title: 'feat: restore the 2018 team project' },
  { lane: 2, title: 'feat: restore the first site' },
  { lane: 0, title: 'Merge branch \'halls\'' },
  { lane: 1, title: 'feat: add the effects lab' },
  { lane: 1, title: 'feat: add the data room' },
  { lane: 1, title: 'feat: add the works hall' },
  { lane: 0, title: 'chore: start the museum' },
]

/** 派工線路：改動之後要跑的檢查，以及各在哪裡跑 */
export const TASKS: readonly RouterTask[] = [
  { name: 'pnpm lint', to: 0 },
  { name: 'pnpm test:e2e', to: 1 },
  { name: 'unittest discover', to: 2 },
  { name: 'pnpm test', to: 0 },
  { name: 'pnpm build', to: 0 },
  { name: 'effects:compare', to: 1 },
]
export const TARGETS: readonly RouterTarget[] = [
  { name: 'Node', note: 'client', color: '#a78bfa' },
  { name: 'Chromium', note: 'browser', color: '#4dd8ea' },
  { name: 'Python', note: 'server', color: '#5fe3a1' },
]

/** 終端機牆：從特效共用的舞台與骨架抄來的幾行；一行只看得到前面十四個字 */
export const CODE: readonly string[] = [
  'const measure = () => {', 'draw(dt)', 'const drawStill = () => {', 'settled = true', 'if (!motion) drawStill()',
  'measure()', 'resizeObserver.observe(canvas)', 'visibility.observe(canvas)', 'sync()', 'return {',
  'setMotion: (enabled) => {', 'motion = enabled', 'view.still = !enabled', 'redraw: () => {', 'if (!request) draw(0)',
  'destroy: () => {', 'cancelAnimationFrame(request)', 'request = 0', 'const previous = params', 'params = next',
  'stage.redraw()', 'beginFrame(ctx, view)', 'frame(view, dt)', 'dispose?.()',
]

/** 檔案星圖：第一個在正中央 */
export const FOLDERS: readonly string[] = [
  'client/', 'src/effects/', 'src/components/', 'src/app/', 'messages/', 'scripts/', 'server/', 'test/',
]
export const FILES: readonly string[] = [
  'engine.ts', 'stage.ts', 'page.tsx', 'globals.css', 'index.tsx', 'collect_stats.py', 'routing.ts', 'lab.spec.ts',
]

/** 衛星殼層要標的城市：名稱在 messages 裡的 key、緯度、經度 */
export const CITIES = [
  ['taipei', 25.03, 121.56], ['tokyo', 35.68, 139.69], ['sydney', -33.87, 151.21], ['dubai', 25.2, 55.27],
  ['cairo', 30.04, 31.24], ['london', 51.51, -0.13], ['newYork', 40.71, -74.01], ['saoPaulo', -23.55, -46.63],
] as const

/** 牽線牌桌：每個專案一張牌，左邊是最新版本，右邊是測試數量 */
export const CARDS: readonly LinkCard[] = PROJECTS.map(({ slug, latest, tests }) => ({
  name: slug, notes: [latest ?? '–', String(tests)],
}))

/** 占比長條：每四週一根，亮的是當時最忙的專案；湊不滿四週的從最前面去掉 */
const SPAN = 4
const skipped = WEEKS.length % SPAN

export const BUSIEST = Array.from({ length: Math.floor(WEEKS.length / SPAN) }, (_, i) => {
  const from = skipped + i * SPAN
  const counts = PROJECTS.map(({ slug, weekly }) => ({ project: slug, count: sum(weekly.slice(from, from + SPAN)) }))
  const total = sum(counts.map(({ count }) => count))
  const { project, count } = counts.reduce((most, next) => (next.count > most.count ? next : most))

  return { week: WEEKS[from], total, project, share: total ? count / total : 0 }
})

/** 半圓錶：七個專案的程式各用什麼語言寫，由多到少 */
const LINES = new Map<string, number>()

for (const { lines } of PROJECTS) {
  for (const [language, count = 0] of Object.entries(lines)) LINES.set(language, (LINES.get(language) ?? 0) + count)
}

export const RUST_SHARE = (LINES.get('Rust') ?? 0) / Math.max(1, sum([...LINES.values()]))
export const LANGUAGES = [...LINES]
  .sort(([, a], [, b]) => b - a)
  .slice(0, 4)
  .map(([language, count]) => [language, whole(count)] as const)

/** 機器人遊行：測試最多的四個專案，最多的那一個走到底 */
const MOST_TESTS = Math.max(1, ...PROJECTS.map(({ tests }) => tests))

export const TESTED: readonly ParadeLane[] = [...PROJECTS]
  .sort((a, b) => b.tests - a.tests)
  .slice(0, 4)
  .map(({ slug, tests }) => ({ name: slug, value: tests / MOST_TESTS }))

/** 通知堆：每個專案一則 */
export const NEWS = PROJECTS.map(({ slug, latest, tests, commits: count, last }, i) => ({
  title: [slug, latest].filter(Boolean).join(' '), tests, commits: count, last, color: SERIES_COLORS[i % SERIES_COLORS.length],
}))

/** 資料關係圖：src/content/types.ts 與 src/lib/stats.ts 裡的型別 */
export const TYPES: Pick<ClassDiagramParams, 'boxes' | 'links'> = {
  boxes: [
    { name: 'ProjectStats', at: [11, 11], fields: [['slug', 'string'], ['commits', 'number']] },
    { name: 'Work', at: [11, 90], fields: [['slug', 'string'], ['kind', 'WorkKind'], ['images', 'WorkImage[]']] },
    { name: 'WorkImage', at: [141, 46], fields: [['id', 'string'], ['alt', 'Localized']] },
    { name: 'Localized', at: [141, 143], fields: [['zh-TW', 'string'], ['en', 'string'], ['ja', 'string']] },
  ],
  links: [[0, 1], [1, 2], [2, 3]],
}

/**
 * 先後順序：這座博物館上線之前的八個步驟。needs 是要先有清單裡的第幾個，
 * 已經間接需要的不重複列（例如建置也要用文案，但字型那一步已經等過它了）。
 */
export const STEPS: readonly DeployFile[] = [
  { name: 'messages', suffix: '.json' },
  { name: 'stats', suffix: '.json' },
  { name: 'fonts', suffix: '.woff2', needs: [0] },
  { name: 'typecheck', needs: [0, 1], isTop: true },
  { name: 'vitest', needs: [2], isTop: true },
  { name: 'next build', needs: [1, 2], isTop: true },
  { name: 'csp', suffix: '.mjs', needs: [5], isTop: true },
  { name: 'playwright', needs: [6], isTop: true },
]

/** 兩個日期：倉庫的帳，天數從十月一日算起；最後一筆晚了三十五天才補記 */
export const LEDGER: readonly LedgerEntry[] = [
  { since: 0, known: 0, change: 500 },
  { since: 40, known: 40, change: 200 },
  { since: 19, known: 54, change: 150 },
]
export const LEDGER_DAYS = 80

const LEDGER_START = Date.UTC(2026, 9, 1)
const DAY = 86_400_000

export const ledgerDay = (day: number): string => monthDay(LEDGER_START + day * DAY)

const LINES_PER_PAGE = 50

/** 兩種寫法：同一個問題的程式與 SQL，step 是對應到第幾步 */
export const QUESTION: Record<'code' | 'query', readonly QueryLine[]> = {
  code: [
    { step: 0, text: 'from(code)' },
    { step: 1, text: '  .keep(c => c.language !== \'Rust\')' },
    { step: 2, text: `  .add('pages', c => c.lines / ${LINES_PER_PAGE})` },
    { step: 3, text: '  .group(' },
    { step: 3, text: '    \'language\',' },
    { step: 3, text: '    { total: sum(\'pages\') }' },
    { step: 3, text: '  )' },
    { step: 4, text: '  .sort(\'total\', -1)' },
  ],
  query: [
    { step: 3, text: 'SELECT', isKeyword: true },
    { step: 3, text: '  language AS "language",' },
    { step: 2, text: `  SUM(lines / ${LINES_PER_PAGE}.0) AS "total"` },
    { step: 0, text: 'FROM', isKeyword: true },
    { step: 0, text: '  code' },
    { step: 1, text: 'WHERE', isKeyword: true },
    { step: 1, text: '  language <> \'Rust\'' },
    { step: 3, text: 'GROUP BY', isKeyword: true },
    { step: 3, text: '  language' },
    { step: 4, text: 'ORDER BY', isKeyword: true },
    { step: 4, text: '  "total" DESC' },
  ],
}

/** 照上面那五步算出來的答案：每種語言幾頁，由多到少 */
const pages = new Map<string, number>()

for (const [language, count = 0] of PROJECTS.flatMap(({ lines }) => Object.entries(lines))) {
  if (language !== 'Rust') pages.set(language, (pages.get(language) ?? 0) + count / LINES_PER_PAGE)
}

export const ANSWER = Array.from(pages, ([name, total]) => ({ name, total: Math.round(total) }))
  .sort((a, b) => b.total - a.total)
