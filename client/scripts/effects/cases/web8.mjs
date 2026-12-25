import { COAST } from '../../../src/effects/satellite-shell/coast.ts'
import { LAND } from '../../../src/effects/satellite-shell/land.ts'

const PAGE = 'web8-stock/index.html'
/** 舞台寬 1080，視窗剛好這麼寬時是 1:1 */
const VIEWPORT = { width: 1080, height: 1500 }

const CITIES = [
  ['New York', 40.71, -74.01], ['London', 51.51, -0.13], ['Berlin', 52.52, 13.4], ['Kyiv', 50.45, 30.52],
  ['Dubai', 25.2, 55.27], ['Singapore', 1.35, 103.82], ['Tokyo', 35.68, 139.69], ['Sao Paulo', -23.55, -46.63],
].map(([name, latitude, longitude]) => ({ name, latitude, longitude }))

/** 原始頁面的海岸線與陸地點陣換成元件自己的那一份，比的是畫法而不是資料 */
const sameEarth = (text) => text
  .replace('const SHORE = COAST.map(', `const SHORE = ${JSON.stringify(COAST)}.map(`)
  .replace(/^const DOTS = .*$/m, `const DOTS = ${JSON.stringify(LAND.rows)}.flatMap((row, r) => {
    const la = 87 - r * 2, n = round(180 * cos(la * RAD));
    return range(n).filter((i) => parseInt(row[i >> 2], 16) >> (3 - i % 4) & 1).map((i) => ground(la, -180 + 360 * (i + .5) / n));
  });`)

/** 終端機裡的字；兩邊用同一份 */
const LINES = [
  'const next = () => {', 'state = state + 1 | 0', 'let t = mix(state)', 'return t / size', 'const range = (a, b)',
  'if (paused) return', 'draw(view, dt)', 'request = next(tick)', 'for (const row of rows)', 'ctx.fillRect(x, y)',
]

const shared = { page: PAGE, viewport: VIEWPORT }

export const cases = [
  {
    ...shared,
    name: 'satellite-shell',
    canvas: 'globe',
    module: '/src/effects/satellite-shell/engine.ts',
    params: JSON.stringify({ cities: CITIES, station: 'ISS' }),
    frames: [1, 30, 90, 240],
    patches: [
      sameEarth,
      // 元件把地球放在正中央，字型用館內的等寬字
      ['cx = v.w / 2 + (slim ? 0 : 2), cy = v.h * .505', 'cx = v.w / 2, cy = v.h / 2'],
      ["'left', 700, 'DJV')", "'left', 700)"],
      ["'700 8.8px DJV,monospace'", "'700 8.8px JBM,monospace'"],
    ],
  },
  {
    ...shared,
    name: 'branch-graph',
    canvas: 'tree',
    module: '/src/effects/branch-graph/engine.ts',
    params: '{}',
    frames: [1, 30, 90, 240],
    patches: [],
  },
  {
    ...shared,
    name: 'task-router',
    canvas: 'route',
    module: '/src/effects/task-router/engine.ts',
    params: '{}',
    // 第 90 格剛好是換下一件工作的瞬間，錯開
    frames: [1, 30, 100, 240],
    // 原始頁面在下面留了說明文字的位置
    patches: [['id="route" data-w="306" data-h="220"', 'id="route" data-w="306" data-h="176"']],
  },
  {
    ...shared,
    name: 'terminal-farm',
    canvas: 'farm',
    module: '/src/effects/terminal-farm/engine.ts',
    params: `{ lines: ${JSON.stringify(LINES)}, states: ['code', 'test', 'done'] }`,
    // 原始頁面到第一次更新才開始畫
    frames: [8, 30, 90, 240],
    patches: [
      [
        'const ALL = SRC.flatMap(s => s[1]).filter(s => s.trim().length > 3)',
        `_s = CONFIG.seed; const ALL = ${JSON.stringify(LINES)}`,
      ],
      ['farmT = 0;', 'farmT = .12;'],
      ['farmT = .12; const c', 'farmT += .12; const c'],
      ['(rnd() < .2 ? 7 : 1)', '1'],
    ],
  },
]
