const PAGE = 'web9-stock/index.html'
/** 舞台寬 1080，視窗剛好這麼寬時是 1:1 */
const shared = { page: PAGE, viewport: { width: 1080, height: 1500 }, frames: [1, 30, 90, 240] }

export const cases = [
  {
    ...shared,
    name: 'strand-swarm',
    canvas: 'fx',
    module: '/src/effects/strand-swarm/engine.ts',
    // 節點的名稱在原始頁面是 DOM，這裡只比線束
    params: '{ nodes: Array(10).fill(\'\') }',
    patches: [
      ['const CU = range(', '_s = CONFIG.seed; const CU = range('],
      // 沒有拆出來的小圖也會用掉亂數
      ['const HUD = [', 'const own = _s; const HUD = ['],
      ['const STARS = range(', '_s = own; const STARS = range('],
      // 元件先更新哪個節點亮著再畫
      ['hub(); CARD.forEach(card);', 'CARD.forEach(card); hub();'],
      // 元件把兩層畫在同一張畫布，換算比例也不先四捨五入
      ['if (GL) GL();', "if (GL) { GL(); c.drawImage($('gl'), 0, 0, 636, 707); }"],
      ['p.x*f*.7736,p.y*f*.7412+.0156', 'p.x*f*(246./318.),p.y*f*(262./353.5)+(5.5/353.5)'],
    ],
  },
  {
    ...shared,
    name: 'line-figures',
    canvas: 'k0',
    module: '/src/effects/line-figures/engine.ts',
    params: '{}',
    // 原始頁面一張圖一個畫布，這裡全部畫到第一個，排成元件的格子；旁邊的數字不畫
    patches: [
      ['const V3 = (x, y, z, a, b) =>', '_s = CONFIG.seed; const V3 = (x, y, z, a, b) =>'],
      ['data-w="203" data-h="111"', 'data-w="550" data-h="208"'],
      ["const c = open('k' + i)", "const c = open('k0', i > 0)"],
      ['cx = L ? 147 : 57, cy = 54', 'cx = 55 + i % 5 * 110, cy = 52 + floor(i / 5) * 104'],
      ["const y = 72; if (o.k === 'm')", "return; const y = 72; if (o.k === 'm')"],
      // 原始頁面把總時間乘上倍率，開久了換圖時會突然狂轉；元件改成累加
      ['ART[i](c, S.t * (1 + o.a * .6), o.c)', 'ART[i](c, o.p = (o.p || 0) + (1 + o.a * .6) / 60, o.c)'],
    ],
  },
  {
    ...shared,
    name: 'mirror-flow',
    canvas: 'bs',
    module: '/src/effects/mirror-flow/engine.ts',
    params: '{ labels: { up: \'BUY\', down: \'SELL\' } }',
    fonts: { mono: 'DJV,monospace' },
    patches: [
      ['const FL = [walk(46, .6, .2), walk(46, .6, .2)];', '_s = CONFIG.seed; const FL = [walk(46, .6, .2), walk(46, .6, .2)]; let own = _s;'],
      ['FL.forEach(a => roll(a, .2, .6));', '{ const rest = _s; _s = own; FL.forEach(a => roll(a, .2, .6)); own = _s; _s = rest; }'],
      // 元件的節拍器會把多等的時間留到下一步
      ['{ nx[k] = s; return true; }', '{ nx[k] += s; return true; }'],
    ],
  },
  {
    ...shared,
    name: 'compass-star',
    canvas: 'star',
    module: '/src/effects/compass-star/engine.ts',
    params: '{}',
    patches: [],
  },
  {
    ...shared,
    name: 'twist-strands',
    canvas: 'hx',
    module: '/src/effects/twist-strands/engine.ts',
    params: '{}',
    // 四邊的留白改成一樣寬
    patches: [['id="hx" data-w="142" data-h="48"', 'id="hx" data-w="138" data-h="46"']],
  },
]
