/** 舞台寬 1080，視窗剛好這麼寬時是 1:1；高度放得下整頁，離開畫面的不會畫 */
const shared = { page: 'web10-team/index.html', viewport: { width: 1080, height: 1500 } }

/** 整頁共用一條亂數；這裡讓要比對的那一段有自己的一條，從種子開始 */
const OWN = 'let own = CONFIG.seed; const alone = (f) => { const rest = _s; _s = own; const v = f(); own = _s; _s = rest; return v; };'
const START = 'const S = { t: 0, clone: 0, hot: -1 }'
/** 元件的節拍器會把多等的時間留到下一步 */
const keepRest = ['{ nx[k] = s; return true; }', '{ nx[k] += s; return true; }']

export const cases = [
  {
    ...shared,
    name: 'file-graph',
    canvas: 'net',
    module: '/src/effects/file-graph/engine.ts',
    params: `{
      names: ['agent-code/', 'mods/blast-radius', 'mods/replay-theater', 'mods/token-weather', 'skills/', 'demos/', 'launch-demos/', '_template/'],
      hub: 'YOUR MODEL', zoom: 'ZOOM',
      files: ['README.md', 'hooks.json', 'pane.png', 'CONTRIBUTING.md', 'proceeded.png', 'cancelled.png', 'showers.png', 'clear.png', 'notes.md', 'index.js'],
    }`,
    // 第 750 格以後鏡頭才會拉近
    frames: [1, 80, 420, 810],
    patches: [
      keepRest,
      ['const HUB = {', '_s = CONFIG.seed; const HUB = {'],
      ['let signals = 0;', 'let signals = 0, own = _s;'],
      ['S.t += dt; S.clone =', 'const rest = _s; _s = own; S.t += dt; S.clone ='],
      ["if (due('hot', dt, 2.3))", "own = _s; _s = rest; if (due('hot', dt, 2.3))"],
      // 元件把中心放在正中央；原始頁面的左邊要讓給圖例
      ['ox = slim ? W * .54 : 378, oy = 232', 'ox = W / 2, oy = H / 2'],
      ['tn.x > 220 &&', 'tn.x > 20 &&'],
      // 菱形改用畫的，不靠字型裡的符號
      ["T(c, '◆', hx, hy + 4.5, 13, '#fff', 'center', 800)", "fillP(c, [[hx, hy - 5], [hx + 5, hy], [hx, hy + 5], [hx - 5, hy]], '#fff')"],
      ['c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); } T(c, `ZOOM', "c.strokeStyle = INK; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); } T(c, `ZOOM"],
    ],
  },
  {
    ...shared,
    name: 'card-links',
    canvas: 'lk',
    module: '/src/effects/card-links/engine.ts',
    params: '{}',
    frames: [1, 90, 240, 600],
    patches: [
      [START, `${OWN} ${START}`],
      ['a.slot = pick(free)', 'a.slot = alone(() => pick(free))'],
      ['m.i = (m.i + ri(1, 6)) % 7', 'm.i = (m.i + alone(() => ri(1, 6))) % 7'],
    ],
  },
  {
    ...shared,
    name: 'tick-dial',
    canvas: 'dial',
    module: '/src/effects/tick-dial/engine.ts',
    params: `{
      groups: [
        ['sales', 9, 15, '#7a0d28', 'rgba(201,79,128,.85)'], ['marketing', 8, 15, '#b03a6a', 'rgba(208,122,160,.85)'],
        ['finance', 8, 12, '#e868e8', 'rgba(217,165,207,.85)'], ['legal', 9, 12, '#9a55e0'], ['design', 7, 10, '#4d93bd'],
        ['data', 10, 12, '#46b588'], ['operations', 9, 15, '#3f8a1f'], ['small-business', 61, 30, '#6e1410'],
      ].map(([name, value, ticks, color, idle]) => ({ name, value, ticks, color, idle })),
      labels: { unit: 'skills', total: 'of 121 skills' },
    }`,
    frames: [1, 90, 240, 600],
    patches: [
      // 元件從第一組開始，盤面放在正中央，左上角的星星數不拆
      ['r: 5, a: 0, k: 0, h:', 'r: 0, a: 0, k: 0, h:'],
      ['const X = 178, Y = 108;', 'const X = 172, Y = 111;'],
      ["T(c, '★', 13, 20, 11, WINE, 'left', 800); T(c, num(CONFIG.repos[4][2]), 26, 20, 10.4, '#4b4839');", ''],
    ],
  },
  {
    ...shared,
    name: 'app-wipe',
    canvas: 'demo',
    module: '/src/effects/app-wipe/engine.ts',
    params: '{}',
    // 五個小程式各看一次，再加上掃換到一半的樣子
    frames: [20, 200, 320, 500, 800, 1100, 1400],
    patches: [
      ['ap = { i: 1, k: 0 }', 'ap = { i: 0, k: 0 }'],
      // 字型裡不一定有的符號，元件改用文字或線條
      ["'upload data.csv → chart it'", "'upload data.csv, chart it'"],
      ["T(c, '✓', 112, y, 9.6, GRN, 'right', 800)", 'poly(c, [[108, y - 3], [110, y - .5], [114, y - 6.5]], GRN, 1.6)'],
    ],
  },
  {
    ...shared,
    name: 'live-tiles',
    canvas: 'q0',
    module: '/src/effects/live-tiles/engine.ts',
    params: '{}',
    frames: [1, 60, 120, 240],
    // 原始頁面一塊磚一個畫布，這裡全部畫到第一個，排成元件的格子
    patches: [
      ['data-w="101" data-h="66"', 'data-w="325" data-h="179"'],
      ["const c = open('q' + i);", "const c = open('q0', i > 0); if (c) c.setTransform(K, 0, 0, K, i % 3 * 111 * K, floor(i / 3) * 93 * K);"],
    ],
  },
]
