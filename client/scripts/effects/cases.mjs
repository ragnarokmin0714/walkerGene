/**
 * 每個特效元件要和哪個原始頁面比對。
 *
 * page     原始頁面（相對於參考資料夾）
 * canvas   原始頁面上的 canvas id
 * module   元件的繪圖引擎
 * patches  載入原始頁面時套用的文字替換：讓該特效有自己的亂數序列，並固定會影響畫面的外部狀態；
 *          也可以是函式，收到整頁原始碼、回傳改好的版本
 * params   傳給元件的參數（在瀏覽器裡求值的運算式）
 * frames   比對第幾格
 */

/** web1：不啟動整頁的模擬資料，只驅動一個畫面；step 是每格先執行的程式 */
const web1 = (canvas, step, init = '') => [
  'Promise.resolve()).then(start);',
  `Promise.resolve()).then(() => {
    layout(); ${init}
    const v = document.getElementById('${canvas}')._v
    let previousFrame = performance.now()
    const loop = (now) => {
      requestAnimationFrame(loop)
      const dt = min(.1, (now - previousFrame) / 1000)
      previousFrame = now
      S.t += dt; ${step}
      v.c.setTransform(1, 0, 0, 1, 0, 0)
      v.c.clearRect(0, 0, v.el.width, v.el.height)
      v.c.setTransform(v.k, 0, 0, v.k, 0, 0)
      v.draw(v.c, v.W, v.H, dt)
    }
    requestAnimationFrame(loop)
  });`,
]
/** 三個正弦疊成的起伏，和 core/math.ts 的 wave 相同 */
const WAVE = 'const wave = (x, s) => sin(x * 1.3 + s) * .5 + sin(x * 2.9 + s * 2.1) * .3 + sin(x * 6.1 + s * 3.7) * .2;'
/** 這個寬度下，web1 的設計單位剛好等於一個 CSS 像素 */
const WEB1_VIEWPORT = { width: 1720, height: 1100 }

/**
 * web3 左邊的面板把好幾張圖畫在同一張畫布上。只留下 from 到 to 之間的那段程式，
 * 畫布縮成 width × height，並把 origin 移到左上角。
 */
const web3View = ({ from, to, origin: [x, y], width, height }) => [
  (source) => {
    const start = source.indexOf(from)
    const code = source.slice(start, source.indexOf(to, start))

    return source.replace('const VIEWS = [', () => `const onlyPart = (c) => { ${code} }; const VIEWS = [`)
  },
  ['<canvas id="view" data-w="414" data-h="434"', `<canvas id="view" data-w="${width}" data-h="${height}"`],
  ['VIEWS[S.tab](c);', `c.translate(${-x}, ${-y}); onlyPart(c); return;`],
]

/** web4 的融球在沒有顯示卡的電腦上很慢；比其他特效時不畫它 */
const WITHOUT_BLOBS = ['drawBlobs(); flow(dt);', 'flow(dt);']
/** web4 有幾張小圖隔幾格才重畫一次；逐格比對時每格都畫 */
const DRAW_EVERY_FRAME = ['if ((slow -= dt) < 0) {', 'if (true) {']
const WEB4_VIEWPORT = { width: 1724, height: 1100 }

/** 固定的走勢與比率，兩邊吃同一份資料 */
const TRACK = {
  area: Array.from({ length: 90 }, (_, i) => Math.round(12000 + 60 * i + 900 * Math.sin(i / 9) + 240 * Math.cos(i * 1.9))),
  rate: Array.from({ length: 90 }, (_, i) => 0.45 + 0.12 * Math.sin(i / 13)),
  even: 0.39,
}
/** 41 種錯開方式的相關程度；存成單精度，和原始頁面的陣列相同 */
const LAGS = Array.from({ length: 41 }, (_, i) =>
  Math.fround(0.86 * Math.exp(-(((i - 25) / 4) ** 2)) - 0.18 * Math.cos(i / 3)))
const OUTCOMES = Array.from({ length: 100 }, (_, i) => Math.sin(i * 2.3) + Math.sin(i * 0.7) > -0.1)

/** 兩座梯子的數量，以及最近 80 次的差距 */
const LADDER = {
  depth: [0, 1].map((side) => Array.from({ length: 10 }, (_, i) => Math.abs(Math.sin(i * 1.9 + side)))),
  edge: Array.from({ length: 80 }, (_, i) => [8 * Math.sin(i / 7), -6 * Math.sin(i / 7) - 2]),
}

/** 72 根固定的蠟燭，兩邊吃同一份資料 */
const CANDLES = Array.from({ length: 72 }, (_, i) => {
  const price = (at) => 68000 + 1800 * Math.cos(at / 23) + 260 * Math.sin(at * 1.7)
  const [open, close] = [price(i), price(i + 1)]

  return {
    open,
    close,
    high: Math.max(open, close) + 40 + 30 * Math.sin(i * 2.3),
    low: Math.min(open, close) - 40 - 30 * Math.cos(i * 1.9),
    volume: 0.4 + 0.3 * Math.sin(i * 0.9),
  }
})

export const cases = [
  {
    name: 'orbit-globe',
    page: 'web3/index.html',
    canvas: 'globe',
    module: '/src/effects/orbit-globe/engine.ts',
    viewport: { width: 1080, height: 1350 },
    frames: [1, 30, 90, 150, 200, 420],
    patches: [
      ['const norm = v => {', 'let mainSeed = sd; sd = 5; const norm = v => {'],
      ['const view3 = {', 'let globeSeed = sd; sd = mainSeed; const view3 = {'],
      [
        'function globe(dt) {',
        `function globe(dt) { mainSeed = sd; sd = globeSeed; drawGlobe(dt); globeSeed = sd; sd = mainSeed; }
         function drawGlobe(dt) {`,
      ],
      ['const w = S.prog[i]; if (w >= 100) continue;', 'continue; const w = 0;'],
      ['S.prog = [100, 100, 100, 100, 6, 3, 1];', ''],
    ],
    params: `(() => {
      const locked = ['BREAKOUT', 'BASIS CARRY', 'NEWS FADE', 'STOP GRID']
      const scanning = [['VOL SHIELD', 58], ['FLUSH REBOUND', 34], ['ALPHA #07', 12]]
      const reasons = ['SL TRIGGERED', 'OVERFIT', 'FEE DRAG', 'LOOK-AHEAD', 'OVER-TRADING']
      return {
        seed: 5,
        hubs: [
          ...locked.map((label) => ({ id: label, label, filled: true })),
          ...scanning.map(([label, done]) => ({ id: label, label: label + ' · ' + done + '%' })),
        ],
        notes: ['3x max', '1st green close', 'both ways', 'half size', 'T-7d short', '50d trend',
          'BTC hedge', 'all-weather', '120 trades', 'flat in chop', 'spot + perp', 'up + down',
          'CPI -24h', '-7.5% halt'],
        labelFrom: 4,
        plateWidth: 100,
        leaders: [
          { hub: 0, start: [221, 73], bendY: 98, color: '#c89a2a' },
          { hub: 1, start: [409, 73], bendY: 98, color: '#c89a2a' },
          { hub: 2, start: [221, 942], bendY: 917, color: '#c89a2a' },
          { hub: 3, start: [409, 942], bendY: 917, color: '#f52f57' },
        ],
        describeAlert: (_, random) => {
          const text = 'KILLED ×' + (6 + random.index(42)) + ' · ' + random.pick(reasons)
          random.next()
          return text
        },
      }
    })()`,
  },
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
    name: 'neural-sphere',
    page: 'web1/index.html',
    canvas: 'corec',
    module: '/src/effects/neural-sphere/engine.ts',
    viewport: WEB1_VIEWPORT,
    frames: [1, 60, 100, 300],
    patches: [
      ['const N = CONFIG.nodes, P = [], E = []', 'seed = 5; const N = CONFIG.nodes, P = [], E = []'],
      ['const EC = [[\'190,205,255\', .62]', 'const coreSeed = seed; const EC = [[\'190,205,255\', .62]'],
      web1(
        'corec',
        'if ((wait -= dt) < 0) { wait = rr(.5, 1.05); fireCable(pick([\'#62aef7\', \'#5bea9d\', \'#ff4358\', \'#f7e84a\'])) }',
        'seed = coreSeed; let wait = .6;',
      ),
    ],
    params: `{
      cables: { colors: ['#62aef7', '#5bea9d', '#ff4358', '#f7e84a'], target: [document.querySelector('#target').clientWidth - 18, 94] },
      fit: { inset: 20, x: .335, y: .465 },
    }`,
  },
  {
    name: 'pixel-number',
    page: 'web1/index.html',
    canvas: 'pnlc',
    module: '/src/effects/pixel-number/engine.ts',
    viewport: WEB1_VIEWPORT,
    frames: [1, 30, 120],
    patches: [web1('pnlc', 'S.shown = ease(S.shown, S.pnl, dt, 1.1);', 'S.shown = 1200; S.pnl = 128460;')],
    params: '{ value: 128460, from: 1200, format: (v) => \'+$\' + v.toLocaleString(\'en-US\', { maximumFractionDigits: 0 }) }',
  },
  {
    name: 'drop-histogram',
    page: 'web1/index.html',
    canvas: 'payc',
    module: '/src/effects/drop-histogram/engine.ts',
    viewport: WEB1_VIEWPORT,
    frames: [1, 45, 60, 300],
    patches: [
      // 右上角的統計和金額前面的加號屬於那一頁的資料
      ['if (W > 520) T(c, `${round((1 - agg.pl) * 100)}% WINS', 'if (false) T(c, `${round((1 - agg.pl) * 100)}% WINS'],
      ['`AVG WIN ${sgn(agg.aw)}`', '`AVG WIN ${usd(agg.aw)}`'],
      web1(
        'payc',
        `if ((wait -= dt) < 0) {
           const v = next(), b = binOf(v), w = v > 0
           wait = rr(.75, 2.1); add(v); drops.push({ b, t: 0, w }); last = { b, w }
         }
         for (let i = 0; i < NB; i++) { hist[i] = ease(hist[i], histT[i], dt, .18); flash[i] = max(0, flash[i] - dt * 1.6) }`,
        `seed = 9; H.res.length = 0; let wait = .6
         const next = () => rnd() < .465 ? fold(458 + gauss() * 250, 6, 895) : -fold(292 + gauss() * 150, 3, 595)
         const add = (pnl) => { H.res.push({ pnl }); if (H.res.length > 120) H.res.shift(); count() }
         for (let i = 0; i < 118; i++) { const v = next(); add(v); last = { b: binOf(v), w: v > 0 } }
         hist.set(histT)`,
      ),
    ],
    params: '{ text: { title: \'PAYOFF ASYMMETRY · 120 MKT\', low: \'AVG LOSS\', high: \'AVG WIN\', foot: \'√ COUNT · ▲ LAST MARKET\' } }',
  },
  {
    name: 'contour-cloud',
    page: 'web1/index.html',
    canvas: 'geoc',
    module: '/src/effects/contour-cloud/engine.ts',
    viewport: WEB1_VIEWPORT,
    frames: [1, 60, 300],
    patches: [['const geo = { pts: [], live: [],', 'seed = 7; const geo = { pts: [], live: [],'], web1('geoc', '')],
    params: '{ text: { best: \'NEAR-ARB\', line: \'UP + DN = $1\', x: \'AVG UP →\', y: \'↑ AVG DN\', ticks: [\'0¢\', \'50¢\', \'100¢\'] } }',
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
    name: 'follow-ribbon',
    page: 'web1/index.html',
    canvas: 'llc',
    module: '/src/effects/follow-ribbon/engine.ts',
    viewport: WEB1_VIEWPORT,
    frames: [1, 60, 300],
    patches: [web1(
      'llc',
      'for (due -= dt; due < 0; due += .05) { record(); H.p.shift(); H.mid.shift() }',
      `${WAVE} seed = 9; let clock = 0, due = 0; H.p.length = H.mid.length = 0
       const record = () => {
         const v = .5 + .44 * wave(clock * .55, 9) + gauss() * .008
         clock += .05; H.p.push(clamp(v, .03, .97))
         const d = H.p[max(0, H.p.length - 1 - round(LAG / .05))]
         H.mid.push(mix(H.mid.at(-1) ?? d, d, .45))
       }
       for (let i = 0; i < 480; i++) record()`,
    )],
    params: '{ text: { from: \'-12S\', to: \'NOW\', ticks: [[.9, \'90%\'], [.6, \'60%\'], [.4, \'40%\'], [.2, \'20%\'], [.03, \'3%\']] } }',
  },
  {
    name: 'echo-lines',
    page: 'web1/index.html',
    canvas: 'cell0',
    module: '/src/effects/echo-lines/engine.ts',
    viewport: WEB1_VIEWPORT,
    frames: [30, 120, 400],
    patches: [
      ['<small>${d[1]}</small><canvas></canvas>', '<small>${d[1]}</small><canvas id="cell${i}"></canvas>'],
      web1(
        'cell0',
        'feedInputs(dt);',
        `${WAVE} INPUTS[0].t = 0; INPUTS[0].d[5] = () => wave(S.t * 1.1, 4); INPUTS[0].d[6] = 1;`,
      ),
    ],
    params: '{}',
  },
  {
    name: 'random-walker',
    page: 'web1/index.html',
    canvas: 'qc',
    module: '/src/effects/random-walker/engine.ts',
    viewport: WEB1_VIEWPORT,
    frames: [2, 60, 300, 900],
    patches: [
      // 第三格的梯形圖是那一頁的資料
      ['{ const g = 24, w = (D.w - 22 - g) / 2', 'if (false) { const g = 24, w = (D.w - 22 - g) / 2'],
      web1(
        'qc',
        `const s = dt * 5, before = S.delta
         S.T -= s; S.mom = ease(S.mom, 0, s, 9) + gauss() * .42 * sqrt(s)
         if (rnd() < dt * .34) S.mom += (S.delta > 0 ? -1 : 1) * (rnd() < .7 ? 1 : -1) * rr(2.5, 6)
         S.delta += S.mom * s * .55 + gauss() * S.sig * .55 * sqrt(s); S.delta *= 1 - s * .004
         S.lead = ease(S.lead, S.mom * 5, dt, .3); S.p = cdf((S.delta + S.lead) / root())
         if (before * S.delta < 0) { H.marks.push([S.T, S.delta, S.delta > 0]); if (H.marks.length > 8) H.marks.shift() }
         S.ps = ease(S.ps, S.p, dt, .22)
         if ((wait -= dt) < 0) {
           wait += .05; H.path.push([S.T, S.delta]); H.trail.push(S.delta + S.lead)
           if (H.trail.length > 46) H.trail.shift()
         }`,
        'seed = 9; let wait = 0',
      ),
    ],
    params: `{
      panels: [{ x: 0, y: 0, width: 363.125, height: 332 }, { x: 371.125, y: 0, width: 272.34375, height: 332 }],
      text: {
        line: 'STRIKE', lead: 'LEAD', band: '±1σ ±2σ √T', times: ['T-300', 'T-150', 'CLOSE'],
        chance: 'P(UP)', spread: (value) => 'σ√T $' + value.toFixed(1), range: ['-$110', '$0', '+$110'],
      },
    }`,
  },
  {
    name: 'wire-ring',
    page: 'web2/index.html',
    canvas: 'wires',
    module: '/src/effects/wire-ring/engine.ts',
    viewport: { width: 1080, height: 1350 },
    frames: [1, 60, 200],
    patches: [
      // 停在第四階段：一條線一直亮著，其他線輪流有光點
      ['go(0, false); play(CONFIG.autoplay && !calm);', 'go(3, false); t = 1; play(false);'],
      ['g.strokeStyle = past(6, 2.6) ? PINK', 'return; g.strokeStyle = past(6, 2.6) ? PINK'],
    ],
    params: `(() => {
      const wire = ([x0, y0, x1, y1, h, v], color, alpha, more) => ({
        start: [x0 - 560, y0 - 612], end: [x1 - 560, y1 - 612], leave: [h, v], color, alpha, ...more,
      })
      const quiet = [[532, 300, 546, 418, 0, 1], [760, 505, 740, 539, -1, 0], [760, 697, 748, 658, -1, 0],
        [760, 889, 690, 756, -1, 0], [340, 927, 407, 731, 1, 0]]
      return {
        accent: '#f0a040',
        pointer: 360 / 7,
        offset: [20, -63],
        wires: [
          wire([340, 246, 452, 451, 1, 0], '#f0a040', 1, { flow: 'always' }),
          ...quiet.map((points) => wire(points, '#5b7391', .6, { flow: 'turns' })),
          wire([340, 440, 392, 515, 1, 0], '#5a6672', .8),
          wire([726, 330, 692, 500, 0, 1], '#f0a040', .75, { dash: [5, 6] }),
          wire([444, 866, 488, 792, 0, -1], '#4a545c', .4, { dash: [2, 6] }),
        ],
      }
    })()`,
  },
  {
    name: 'heat-field',
    page: 'web3/index.html',
    canvas: 'view',
    module: '/src/effects/heat-field/engine.ts',
    viewport: { width: 1080, height: 1350 },
    frames: [1, 60, 300],
    patches: [
      ['const heat = Array.from({ length: 44 * 22 }', 'sd = 5; const heat = Array.from({ length: 44 * 22 }'],
      // 線的進度原本跟著分頁的計時走
      ['const n = clamp(floor(14 + (S.tabT / CONFIG.tabSeconds) * 20), 2, 33)', 'const n = max(1, round(clamp(S.t % 11 / 9) * 33))'],
      ...web3View({
        from: 'const cw = 340 / 44', to: 'T(c, \'LONGS SWEPT\'', origin: [12, 193], width: 340, height: 172,
      }),
    ],
    params: '{ path: Array.from({ length: 34 }, (_, i) => [i * 7.9 / (340 / 44), (3 + i * .36 + Math.sin(i * .55) * 1.1) * 1.05]) }',
  },
  {
    name: 'hex-radar',
    page: 'web3/index.html',
    canvas: 'view',
    module: '/src/effects/hex-radar/engine.ts',
    viewport: { width: 1080, height: 1350 },
    frames: [1, 60, 300],
    patches: web3View({
      from: 'const rx = 115, ry = 305, hexa', to: 'T(c, \'PASS / FAIL', origin: [0, 216], width: 230, height: 186,
    }),
    params: '{ labels: [\'SHARPE\', \'WIN\', \'FEES\', \'LOW DD\', \'UNSEEN\', \'FEW TX\'] }',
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
    name: 'candles',
    page: 'web1/index.html',
    canvas: 'cndc',
    module: '/src/effects/candles/engine.ts',
    viewport: WEB1_VIEWPORT,
    frames: [1, 30],
    patches: [
      // 上面那排圖例拿掉，圖往上移
      ['y0 = 54, y1 = Hh - 58, v1 = Hh - 8', 'y0 = 24, y1 = Hh - 58, v1 = Hh - 8'],
      ['T(c, \'- - VWAP\', 12, 38', 'return; T(c, \'- - VWAP\', 12, 38'],
      web1('cndc', '', `candles.length = 0
        for (const { open: o, close: c, high: h, low: l, volume: v } of ${JSON.stringify(CANDLES)}) candles.push({ o, c, h, l, v })
        S.price = candles.at(-1).c; S.mom = S.price - candles.at(-1).o; indicators();`),
    ],
    params: `{ speed: 0, data: ${JSON.stringify(CANDLES)} }`,
  },
  {
    name: 'glow-area',
    page: 'web1/index.html',
    canvas: 'eqc',
    module: '/src/effects/glow-area/engine.ts',
    viewport: WEB1_VIEWPORT,
    frames: [1, 30, 90],
    patches: [
      ['const x0 = 58, x1 = W - 54, y0 = 40, y1 = Hh - 16', 'const x0 = 58, x1 = W - 54, y0 = 14, y1 = Hh - 16'],
      web1('eqc', '', `const track = ${JSON.stringify(TRACK)}; H.eq = track.area; H.wr = track.rate; agg.al = -39; agg.aw = 61`),
    ],
    params: `{ data: ${JSON.stringify(TRACK)}, format: (value) => '$' + (value / 1000).toFixed(1) + 'K' }`,
  },
  {
    name: 'charge-bar',
    page: 'web1/index.html',
    canvas: 'sc4',
    module: '/src/effects/charge-bar/engine.ts',
    viewport: WEB1_VIEWPORT,
    frames: [1, 30, 90],
    patches: [
      ['s = ((S.t * .75 + n * .23) % 1.25) * x', 's = ((S.t * .75) % 1.25) * x'],
      web1('sc4', '', 'slider.wr = .62; slider.be = .4;'),
    ],
    params: '{ bars: [{ value: .62, color: \'#5bea9d\', mark: .4 }] }',
  },
  {
    name: 'lag-bars',
    page: 'web1/index.html',
    canvas: 'xcc',
    module: '/src/effects/lag-bars/engine.ts',
    viewport: WEB1_VIEWPORT,
    frames: [1, 10, 60],
    patches: [
      web1('xcc', '', `xc.v.set(${JSON.stringify(LAGS)}); xc.rho = max(...xc.v); xc.best = xc.v.indexOf(xc.rho);`),
    ],
    params: `{ values: ${JSON.stringify(LAGS)}, range: ['-5S', '0', '+5S'] }`,
  },
  {
    name: 'run-steps',
    page: 'web1/index.html',
    canvas: 'runc',
    module: '/src/effects/run-steps/engine.ts',
    viewport: WEB1_VIEWPORT,
    frames: [1, 30],
    patches: [
      // 原始頁面的刻度從 0 到 1 慢慢拉開；這裡直接從資料的範圍開始
      web1('runc', '', `H.runs = ${JSON.stringify(OUTCOMES)}.map((won) => won ? 1 : -1)
        const levels = H.runs.reduce((list, v) => [...list, list.at(-1) + v], [0])
        rLo = min(...levels); rHi = max(...levels);`),
    ],
    params: `{ outcomes: ${JSON.stringify(OUTCOMES)}, title: 'RUN LENGTH' }`,
  },
  {
    name: 'depth-walls',
    page: 'web3/index.html',
    canvas: 'view',
    module: '/src/effects/depth-walls/engine.ts',
    viewport: { width: 1080, height: 1350 },
    frames: [1, 60, 300],
    patches: web3View({
      from: 'const wall = 43000', to: 'T(c, \'BIDS  Σ BTC\'', origin: [12, 40], width: 390, height: 112,
    }),
    params: `{
      bids: [14, 28], asks: [10, 31],
      format: (side, at) => side.toUpperCase() + ' WALL ' + (43700 + (side === 'bid' ? -1 : 1) * at * 26).toLocaleString('en-US'),
    }`,
  },
  {
    name: 'link-matrix',
    page: 'web3/index.html',
    canvas: 'view',
    module: '/src/effects/link-matrix/engine.ts',
    viewport: { width: 1080, height: 1350 },
    frames: [1, 60, 300],
    patches: [
      // 原始頁面的格距有小數，畫布寬高卻是整數；改成除得盡的格距才能比
      (source) => source.replaceAll('* 53.4', '* 53.5').replaceAll('* 35.6', '* 35.5'),
      ...web3View({
        from: 'const h1 = floor(S.t / 1.1) % 15;', to: 'T(c, \'24H HIGH', origin: [12, 20], width: 362, height: 231,
      }),
    ],
    params: `{
      names: ['BTC', 'SOL', 'ETH', 'SUI', 'HYPE', 'BNB'],
      values: [[1, .93, .94, .86, .62, .89], [.93, 1, .9, .88, .55, .85], [.94, .9, 1, .84, .58, .87],
        [.86, .88, .84, 1, .49, .8], [.62, .55, .58, .49, 1, .57], [.89, .85, .87, .8, .57, 1]],
    }`,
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
  {
    name: 'spark-flight',
    page: 'web1/index.html',
    canvas: 'calc',
    module: '/src/effects/spark-flight/engine.ts',
    viewport: WEB1_VIEWPORT,
    frames: [1, 40, 120, 300],
    patches: [
      // 刻度與格線屬於那一頁的資料
      ['[.4, .7, 1].forEach(v => { seg(c, 40, Y(v)', '[].forEach(v => { seg(c, 40, Y(v)'],
      ['seg(c, 40, Y(.3), W - 14, Y(.3), C.line, 1.2); [.3, .5, .7, .9].forEach(', '[].forEach('],
      // 原始頁面的火花畫在另一張蓋住三個面板的畫布上；這裡和圓圈畫在一起
      web1(
        'calc',
        `for (const b of bins) { b.heat = max(0, b.heat - dt / 2.6); b.y = ease(b.y, b.ty, dt, .4) }
         if ((wait -= dt) <= 0) {
           const k = floor(rnd() * 8); wait = rr(.6, 1.3); const n = 1 + floor(rnd() * 4)
           for (let i = 0; i < n; i++) {
             const b = bins[(k + i) % 8]
             flies.push({
               t: -i * .09, d: .62, a: [.03 * v.W, .12 * v.H], h: -46, col: C.yellow,
               get b() { return [mix(40, v.W - 18, (b.x - .3) / .7), mix(v.H - 36, 40, (b.y - .3) / .7)] },
               hit: () => { b.heat = 1; b.ty = clamp(b.x + gauss() * .035, .32, .995) },
             })
           }
         }`,
        `seed = 9; let wait = .3; bins.length = 0
         for (let i = 0; i < 8; i++) {
           const x = mix(.4, .96, i / 7), y = clamp(x + gauss() * .035, .32, .995)
           bins.push({ x, y, ty: y, heat: 0 })
         }
         const own = document.getElementById('calc')._v, sky = document.getElementById('flyc')._v, drawBins = own.draw
         own.draw = (c, W, Hh, dt) => { drawBins(c, W, Hh, dt); sky.draw(c, W, Hh, dt) }`,
      ),
    ],
    params: '{}',
  },
  {
    name: 'price-ladder',
    page: 'web1/index.html',
    canvas: 'qc',
    module: '/src/effects/price-ladder/engine.ts',
    viewport: WEB1_VIEWPORT,
    frames: [1, 30, 90],
    patches: [
      // 同一張畫布的前兩格是 random-walker；這裡只畫第三格，畫布縮成兩座梯子的寬度
      ['const [A, B, D] = bx', 'const [A, B] = bx, D = { x: 0, y: 0, w: W, h: Hh }'],
      ['{ const x0 = A.x + 14', 'if (false) { const x0 = A.x + 14'],
      ['{ const x0 = B.x + 24', 'if (false) { const x0 = B.x + 24'],
      ['const s = book[(q + i * 3) % 8].sh / 4400', 'const s = DEPTH[i][q - 1]'],
      // 原始頁面外側只留 11 像素，刻度的數字會被切掉一點；元件改成 18
      ['w = (D.w - 22 - g) / 2', 'w = (D.w - 36 - g) / 2'],
      ['x = D.x + 11 + i * (w + g)', 'x = D.x + 18 + i * (w + g)'],
      ['c.rect(x - 11, y0, w + 22', 'c.rect(x - 18, y0, w + 36'],
      web1('qc', '', `const own = document.getElementById('qc')._v
        own.el.style.width = '400px'; own.el.width = own.W = 400
        S.ps = .62; S.askUp = .57; S.askDn = .44
        H.edge = ${JSON.stringify(LADDER.edge)}.map(([up, down]) => [0, up, down])`),
      ['const lad = [.5, .5]', `const DEPTH = ${JSON.stringify(LADDER.depth)}, lad = [.5, .5]`],
    ],
    params: `{
      tag: 'OWN',
      rungs: [
        { name: 'UP', color: '#5bea9d', own: .62, ask: .57, depth: ${JSON.stringify(LADDER.depth[0])},
          edge: ${JSON.stringify(LADDER.edge.map(([up]) => up))} },
        { name: 'DN', color: '#ff4358', own: 1 - .62, ask: .44, depth: ${JSON.stringify(LADDER.depth[1])},
          edge: ${JSON.stringify(LADDER.edge.map(([, down]) => down))} },
      ],
    }`,
  },
]
