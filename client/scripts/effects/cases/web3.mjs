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
]
