/** web5：十個統計模型，每個畫布 336 × 236；寬度 1440 時剛好 1:1，高度要放得下整頁，離開畫面的不會畫 */
const VIEWPORT = { width: 1440, height: 1900 }

/**
 * 整頁共用一條亂數，這裡讓要比對的模型從種子重新開始，只推進它自己。
 * start 是模型的第一行，end 是下一個模型的第一行；shared 是它會自己推進的另一個模型。
 */
const only = (name, [start, end], shared = name) => [
  [start, `_s = CONFIG.seed; ${start}`],
  [end, `const own = _s; ${end}`],
  [
    'for (const [m, n] of warm) for (let i = 0; i < n; i++) m.tick();',
    `const steps = new Map(warm), run = (m) => { for (let i = 0; i < steps.get(m); i++) m.tick() };
     _s = own; run(${name}); const next = _s;
     for (const m of steps.keys()) if (m !== ${name} && m !== ${shared}) run(m);
     _s = next;`,
  ],
  ['for (const p of PANELS) { p.acc += dt;', `for (const p of PANELS.filter((p) => p.m === ${name})) { p.acc += dt;`],
  ['p.acc = rr(0, p.m.every)', 'p.acc = 0'],
]

const model = (name, canvas, { patches, ...rest }) => ({
  name,
  page: 'web5-math/index.html',
  canvas,
  module: `/src/effects/${name}/engine.ts`,
  viewport: VIEWPORT,
  frames: [1, 30, 90, 240],
  patches,
  ...rest,
})

export const cases = [
  model('posterior-fan', 'c0', {
    patches: only('gp', ['const gp = (() => {', 'const pf = (() => {']),
    params: `{ labels: {
      history: 'posterior f | quotes', now: 'NOW', forecast: 'forecast ±95%', gap: 'no quotes',
      likelihood: 'likelihood  ℓ × σ',
    } }`,
  }),
  model('particle-filter', 'c1', {
    patches: [
      ...only('pf', ['const pf = (() => {', 'const mj = (() => {']),
      ['if (m.live && rnd() < .5) say(', 'if (false) say('],
    ],
    params: '{ labels: { hidden: \'ln σ² · 420 particles\', seen: \'returns inside ±1.96 σ\', useful: \'ESS\' } }',
  }),
  model('jump-finder', 'c2', {
    patches: only('mj', ['const mj = (() => {', 'const vp = (() => {']),
    params: `{ labels: {
      price: 'price · jumps found by |r| / σ', test: 'jump test', threshold: '5% critical 3.83',
      spread: 'log-density', bell: '-- Gauss',
    } }`,
  }),
  model('flow-buckets', 'c3', {
    patches: only('vp', ['const vp = (() => {', 'const is = (() => {']),
    params: `{ labels: {
      gap: '|OI|', average: 'VPIN = mean of 50', buckets: 'buys / sells per bucket',
      buy: 'buy', sell: 'sell', calm: 'CALM', toxic: 'TOXIC',
    } }`,
  }),
  model('crowd-lattice', 'c4', {
    patches: only('is', ['const is = (() => {', 'const he = (() => {']),
    params: `{ heat: 2.35 / (2 / Math.log(1 + Math.SQRT2)), labels: {
      herding: 'HERDING', mixed: 'MIXED', buying: 'buying', newsBuy: 'NEWS BUY', newsSell: 'NEWS SELL',
      order: '|M| · T/Tc', row: 'one row of traders', neighbours: 'P(buy | nbrs)',
    } }`,
  }),
  model('fit-surface', 'c5', {
    patches: only('he', ['const he = (() => {', 'const uni = (() => {']),
    params: `{ labels: {
      surface: 'implied vol · moneyness × maturity', error: ['RMSE', 'vol pt'],
      dials: ['√v₀ spot', '√θ long', 'ξ vol-vol', 'ρ skew'],
    } }`,
  }),
  model('noise-spectrum', 'c6', {
    patches: only('mp', ['const mp = (() => {', 'const hr = (() => {']),
    params: `{ labels: {
      spectrum: 'eigenvalues · 32 assets', band: 'noise band', market: 'market', sample: 'sample',
      cleaning: 'cleaning', cleaned: 'cleaned', truth: 'truth', factors: 'factors', noise: 'noise',
    } }`,
  }),
  model('capital-tree', 'c7', {
    patches: [
      ...only('hr', ['const uni = (() => {', 'const co = (() => {'], 'mp'),
      // 原始頁面借用上一個模型的樣本；元件自己看 48 次新的
      ['if (!mp.E) mp.tick();', 'for (let i = 0; i < 3; i++) mp.tick();'],
      ['range(90, () => [rnd(), rnd(), rr(.5, 1)])', 'range(90, () => [rnd(), 0, rr(.5, 1)])'],
    ],
    params: `{ labels: {
      title: 'capital splits by cluster risk', spread: 'N_eff', groups: ['MAJORS', 'LAYER-2', 'MEME', 'DEFI'],
    } }`,
  }),
  model('tail-cloud', 'c8', {
    patches: only('co', ['const co = (() => {', 'const ts = (() => {']),
    params: `{ labels: {
      pair: 'A × B', crash: 'crash', curve: 'P(V<q | U<q)', counts: 'joint 5% crashes in the last 900 returns',
      bars: ['seen', 't copula', 'Gaussian'],
    } }`,
  }),
  model('bandit-lanes', 'c9', {
    patches: [
      ...only('ts', ['const ts = (() => {', 'const f2 = v => v.toFixed(2)']),
      // 原始頁面把次數寫在句子中間，元件一律放在最後
      ['`cumulative regret · ${m.n} orders`', '`cumulative regret · ${m.n}`'],
    ],
    params: `{
      lanes: [['LIT', .48], ['MID', .56], ['DARK', .724], ['RFQ', .41], ['AMM', .655]].map(([name, rate]) => ({ name, rate })),
      labels: {
        guesses: 'fill-rate posteriors', share: 'share of orders', regret: 'cumulative regret ·',
        rules: ['random', 'UCB1', 'Thompson', 'ε-greedy'],
      },
    }`,
  }),
]
