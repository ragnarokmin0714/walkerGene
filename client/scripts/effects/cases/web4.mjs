/** web4 的融球在沒有顯示卡的電腦上很慢；比其他特效時不畫它 */
const WITHOUT_BLOBS = ['drawBlobs(); flow(dt);', 'flow(dt);']
/** web4 有幾張小圖隔幾格才重畫一次；逐格比對時每格都畫 */
const DRAW_EVERY_FRAME = ['if ((slow -= dt) < 0) {', 'if (true) {']
const WEB4_VIEWPORT = { width: 1724, height: 1100 }

export const cases = [
  {
    name: 'metaballs',
    page: 'web4/index.html',
    canvas: 'gl',
    module: '/src/effects/metaballs/engine.ts',
    viewport: WEB4_VIEWPORT,
    // 沒有顯示卡的環境要用 CPU 算，格數取少一點
    frames: [1, 20, 45],
    patches: [['const NB = clamp(', 'sd = 9; const NB = clamp(']],
    params: '{}',
  },
  {
    name: 'flow-lines',
    page: 'web4/index.html',
    canvas: 'flow',
    module: '/src/effects/flow-lines/engine.ts',
    viewport: WEB4_VIEWPORT,
    frames: [1, 60, 240, 600],
    patches: [
      WITHOUT_BLOBS,
      ['const LX = 376, RX = 1328', 'sd = 9; const LX = 376, RX = 1328'],
      ['function linePt(i, k) {', 'let flowSeed = sd; function linePt(i, k) {'],
      [
        'function flow(dt) {',
        `function flow(dt) { const keep = sd; sd = flowSeed; drawFlow(dt); flowSeed = sd; sd = keep }
         function drawFlow(dt) {`,
      ],
      // 標籤、球的名字和旁邊卡片的走線屬於那一頁的資料，不是這個特效
      ['if ((flow.w = (flow.w ?? 1) - dt) < 0) {', 'if (false) {'],
      ['B.slice(0, 4).forEach((b, i) => { const [x, y] = scr(b);', '[].forEach((b, i) => { const [x, y] = scr(b);'],
      ['T(c, `SET $${S.cost.toFixed(4)}`, 612', '0 && T(c, `SET $${S.cost.toFixed(4)}`, 612'],
      ['IO.forEach((o, i) => { const L = o.d[0] === \'L\', y = o.y - 34', '[].forEach((o, i) => { const L = o.d[0] === \'L\', y = o.y - 34'],
    ],
    params: '{ inset: [376, 370] }',
  },
  {
    name: 'phase-fan',
    page: 'web4/index.html',
    canvas: 'pha',
    module: '/src/effects/phase-fan/engine.ts',
    viewport: WEB4_VIEWPORT,
    // 原始頁面第一格的外框線寬還是預設值，從第二格開始比
    frames: [2, 60, 300],
    patches: [
      WITHOUT_BLOBS, DRAW_EVERY_FRAME],
    params: '{ labels: [\'BTC\', \'BTC\', \'ETH\', \'ETH\'], corners: [\'↑ long UP\', \'↓ long DOWN\', \'size →\'] }',
  },
  {
    name: 'tide-gauge',
    page: 'web4/index.html',
    canvas: 'osc',
    module: '/src/effects/tide-gauge/engine.ts',
    viewport: WEB4_VIEWPORT,
    frames: [1, 60, 300],
    patches: [
      WITHOUT_BLOBS,
      DRAW_EVERY_FRAME,
      [
        'for (let i = 0; i < 260; i++) hstep(); function hstep() {',
        `let tideSeed = 9; for (let i = 0; i < 260; i++) hstep()
         function hstep() { const keep = sd; sd = tideSeed; moveTide(); tideSeed = sd; sd = keep }
         function moveTide() {`,
      ],
    ],
    params: `{
      text: {
        above: '▲ UP CHEAP', below: '▼ DOWN CHEAP', zones: 'BUY LIMIT ZONES ±1 ±2', range: ['-260 TICKS', 'NOW'],
      },
    }`,
  },
  {
    name: 'signal-grid',
    page: 'web4/index.html',
    canvas: 'arr',
    module: '/src/effects/signal-grid/engine.ts',
    viewport: WEB4_VIEWPORT,
    frames: [1, 60, 300],
    patches: [
      WITHOUT_BLOBS,
      DRAW_EVERY_FRAME,
      ['const cells = Array.from({ length: 6 }', 'sd = 9; const cells = Array.from({ length: 6 }'],
      ['function arr() {', 'let gridSeed = sd; function arr() {'],
      [
        'cells.forEach(r => { r.shift(); r.push([rnd(), rnd()]); });',
        `const keep = sd; sd = gridSeed
         cells.forEach(r => { r.shift(); r.push([rnd(), rnd()]); }); gridSeed = sd; sd = keep;`,
      ],
    ],
    params: '{ labels: [\'BTC UP\', \'BTC DN\', \'ETH UP\', \'ETH DN\', \'PAIRS\', \'REST\'], range: [\'-9s\', \'now\'] }',
  },
  {
    name: 'ghost-paths',
    page: 'web4/index.html',
    canvas: 'inv',
    module: '/src/effects/ghost-paths/engine.ts',
    viewport: WEB4_VIEWPORT,
    frames: [1, 60, 300, 900],
    patches: [
      WITHOUT_BLOBS,
      DRAW_EVERY_FRAME,
      // 只比圖的本體：門檻的名稱、線頭的標籤、圖例與下面的比例條屬於那一頁的資料
      ['id="inv" data-w="672" data-h="226"', 'id="inv" data-w="648" data-h="176"'],
      ['const c = open(\'inv\'), x0 = 32', 'const c = open(\'inv\'); c.translate(-24, 0); const x0 = 32'],
      ['seg(c, x0, y, x1, y, l, 1.8, [8, 5]);', 'seg(c, x0, y, x1, y, l, 1.8, [8, 5]); return;'],
      ['glow(c, x, y, 9, k, .9); y = ly[i];', 'glow(c, x, y, 9, k, .9); return;'],
      ['T(c, \'Δ = INVENTORY', 'return; T(c, \'Δ = INVENTORY'],
      ['const ghosts = Array.from({ length: 26 }', 'sd = 9; const ghosts = Array.from({ length: 26 }'],
      ['function inv() {', 'let pathSeed = sd; function inv() {'],
      ['nx.inv += .11; hist.inv.forEach(', 'nx.inv += .11; const keep = sd; sd = pathSeed; hist.inv.forEach('],
      ['[0, -.32, .1, .22][i], -70, 60)); });', '[0, -.32, .1, .22][i], -70, 60)); }); pathSeed = sd; sd = keep;'],
    ],
    params: '{}',
  },
  {
    name: 'pinch-ribbon',
    page: 'web4/index.html',
    canvas: 'bow',
    module: '/src/effects/pinch-ribbon/engine.ts',
    viewport: WEB4_VIEWPORT,
    frames: [1, 60, 300],
    patches: [
      WITHOUT_BLOBS,
      DRAW_EVERY_FRAME,
      // 只比帶子；右邊的金額屬於那一頁的資料
      ['id="bow" data-w="396" data-h="180"', 'id="bow" data-w="254" data-h="154"'],
      ['const c = open(\'bow\'), x0 = 24', 'const c = open(\'bow\'); c.translate(-14, -8); const x0 = 24'],
      ['T(c, \'IF UP WINS\', x0, 14', 'return; T(c, \'IF UP WINS\', x0, 14'],
    ],
    params: '{}',
  },
]
