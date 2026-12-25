const PAGE = 'web6-stock/index.html'
/** 舞台寬 1080，視窗剛好這麼寬時是 1:1 */
const shared = { page: PAGE, viewport: { width: 1080, height: 1500 }, frames: [1, 30, 100, 250] }

const GROUPS = Object.entries({
  TECH: {
    NOVA: 118, APEX: 104, MERI: 92, ORBI: 88, AVIO: 44, MIRA: 42, MOSS: 24, ARGO: 23, ORLA: 13, CIRO: 11, PLUM: 11,
    NIMB: 9, IRIS: 8, CRUX: 6,
  },
  CONSUMER: { BAZR: 72, TERA: 43, WILD: 34, COVE: 15, HOMA: 12, PINE: 11, KOLA: 10, MNCH: 7 },
  FINANCE: { BROK: 32, JUNO: 26, VANT: 20, MASQ: 15, BANC: 11, GUIL: 8 },
  HEALTH: { LYRA: 26, JADE: 16, ABLE: 14, UNIT: 9 },
  'ENERGY, INDUSTRY': { OXEN: 18, CREV: 10, GEAR: 10, CATO: 8, RAIL: 7 },
}).map(([name, items]) => ({ name, items: Object.entries(items) }))

const QUARTERS = [
  ['Q2\'26', 47, 56], ['Q3\'26', 57, 57], ['Q4\'26', 68, 62], ['Q1\'27', 82, 71], ['Q2\'27', 96, 63], ['Q3\'27', 116, 57],
]

const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const YIELDS = [
  ['Jan 2022', 0.2, 1.3, 1.6, 2], ['Aug 2022', 2.7, 3.1, 3, 3.2], ['Jun 2023', 5.2, 4.1, 3.8, 3.9],
  ['Oct 2023', 5.3, 4.8, 4.8, 4.9], ['Sep 2024', 4.7, 3.5, 3.7, 4.1], ['Mar 2025', 4.2, 4, 4.3, 4.6],
  ['Feb 2026', 3.6, 3.7, 4.2, 4.8], ['Dec 2026', 4.3, 4.9, 5, 5.4],
]

/** 照原始頁面的算法把每個月補滿，元件就一個月收到一張 */
function monthly() {
  const smooth = (k) => k * k * (3 - 2 * k)
  const noise = (x, s) => Math.sin(x * 1.3 + s) * 0.5 + Math.sin(x * 2.9 + s * 2.1) * 0.3 + Math.sin(x * 6.1 + s * 3.7) * 0.2
  const monthOf = ([name]) => Number(name.split(' ')[1]) * 12 + MONTHS.indexOf(name.split(' ')[0])

  return YIELDS.flatMap((from, i) => {
    const to = YIELDS[i + 1]

    if (!to) return [{ name: from[0], rates: from.slice(1) }]

    return Array.from({ length: monthOf(to) - monthOf(from) }, (_, k) => {
      const month = monthOf(from) + k
      const share = smooth(k / (monthOf(to) - monthOf(from)))

      return {
        name: `${MONTHS[month % 12]} ${Math.floor(month / 12)}`,
        rates: [1, 2, 3, 4].map((term) =>
          from[term] + (to[term] - from[term]) * share + 0.06 * noise(month * 0.9, term)),
      }
    })
  })
}

export const cases = [
  {
    ...shared,
    name: 'tree-map',
    canvas: 'map',
    module: '/src/effects/tree-map/engine.ts',
    params: JSON.stringify({ groups: GROUPS }),
    patches: [
      // 前兩欄也先扣掉間隔再分，和其他組用同一種算法
      [
        'const wt = w * sum(g.TECH) / all, wc = w * sum(g.CONSUMER) / all,',
        'const wt = (w - 3) * sum(g.TECH) / all, wc = (w - wt - 6) * sum(g.CONSUMER) / (all - sum(g.TECH)),',
      ],
      // 漲跌全部換成元件的走法，並用自己的亂數
      ['.filter(k => !ST[k]).map(k => ({ k, d: gauss() * .9, prev: 0 }))', '.map(k => ({ k, d: 0, prev: 0 }))'],
      ['const s = ST[k], d = s ? (s.p / s.prev - 1) * 100 :', 'const s = null, d = s ? 0 :'],
      ['while (AL.length < 5 && WAIT.length) pushAlert();', `
        let own = CONFIG.seed;
        const alone = (run) => { const rest = _s; _s = own; run(); own = _s; _s = rest; };
        alone(() => OTHER.forEach(x => { x.d = gauss() * .9; }));
        tick = () => alone(() => {
          const m = gauss(); for (const x of OTHER) x.d += (m * .4 + gauss()) * .035 - x.d * .002;
        });`],
      ['if (mapT > .7) { mapT = 0;', 'if (mapT > .7) { mapT -= .7;'],
    ],
  },
  {
    ...shared,
    name: 'share-bars',
    canvas: 'fin',
    module: '/src/effects/share-bars/engine.ts',
    params: JSON.stringify({
      title: 'NOVA, $B PER QUARTER',
      bars: QUARTERS.map(([name, value, share]) => ({ name, value, share: share / 100 })),
    }),
    patches: [],
  },
  {
    ...shared,
    name: 'yield-curve',
    canvas: 'yc',
    module: '/src/effects/yield-curve/engine.ts',
    params: JSON.stringify({ frames: monthly(), labels: { title: '3M BILL TO 30-YEAR, %' } }),
    frames: [1, 100, 250, 500, 800],
    patches: [],
  },
]
