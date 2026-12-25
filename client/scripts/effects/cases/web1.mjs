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
