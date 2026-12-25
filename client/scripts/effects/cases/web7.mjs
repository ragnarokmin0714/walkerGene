const PAGE = 'web7-stock/index.html'
/** 舞台寬 1080，視窗剛好這麼寬時是 1:1 */
const shared = { page: PAGE, viewport: { width: 1080, height: 1500 }, frames: [1, 30, 100, 250] }

const BOXES = [
  { name: 'Book', at: [11, 11], fields: [['name', 'String']] },
  { name: 'Product', at: [141, 46], fields: [['ticker', 'String'], ['kind', 'Kind']] },
  { name: 'Trade', at: [11, 90], fields: [['quantity', 'Integer'], ['price', 'Float'], ['day', 'Date']] },
  { name: 'Quote', at: [141, 156], fields: [['day', 'Date'], ['close', 'Float']] },
]

const FILES = [
  { name: 'book' },
  { name: 'product' },
  { name: 'trade', needs: [0, 1] },
  { name: 'quote', needs: [1] },
  { name: 'v_position', needs: [2], isTop: true },
  { name: 'v_last', needs: [3], isTop: true },
  { name: 'v_value', needs: [4, 5], isTop: true },
  { name: 'v_desk', needs: [6, 0], isTop: true },
].map((file) => ({ ...file, suffix: '.sql' }))

export const cases = [
  {
    ...shared,
    name: 'price-grid',
    canvas: 'gr',
    module: '/src/effects/price-grid/engine.ts',
    params: JSON.stringify({
      labels: {
        strike: 'STRIKE',
        days: '{days}D',
        picked: '{strike} call, {days} days',
        delta: 'moves ${delta} per $1',
        volatility: 'VOLATILITY OF 22 DAYS',
        note: 'Black–Scholes, priced in this page',
      },
    }),
    patches: [
      // 元件不畫蠟燭，也沒有申請人，不替它們抽亂數
      ['h: max(o, P.c) + w * abs(gauss()) * .7, l: min(o, P.c) - w * abs(gauss()) * .7', 'h: max(o, P.c), l: min(o, P.c)'],
      ['function applicant() {', 'function applicant() { return;'],
    ],
  },
  {
    ...shared,
    name: 'class-diagram',
    canvas: 'ms',
    module: '/src/effects/class-diagram/engine.ts',
    params: JSON.stringify({
      boxes: BOXES, links: [[0, 2], [2, 1], [1, 3]], notes: ['every field has a type', 'a small sample model'],
    }),
    // 元件從方塊的邊緣與正中央算出連線，原始頁面是手寫的座標，差一兩個像素
    patches: [
      ['[[65, 47], [65, 90]]', '[[65, 48], [65, 90]]'],
      ['[[119, 125], [130, 125], [130, 74], [141, 74]]', '[[119, 124.5], [130, 124.5], [130, 72.5], [141, 72.5]]'],
      ['[[195, 100], [195, 156]]', '[[195, 99], [195, 156]]'],
    ],
  },
  {
    ...shared,
    name: 'two-clocks',
    canvas: 'bt',
    module: '/src/effects/two-clocks/engine.ts',
    fonts: { display: 'SG,sans-serif' },
    params: `{
      entries: [
        { since: 0, known: 0, change: 500 }, { since: 40, known: 40, change: 200 }, { since: 19, known: 54, change: 150 },
      ],
      days: 80,
      dayName: (day) => {
        const date = new Date(2026, 9, 1 + day)

        return ${JSON.stringify('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '))}[date.getMonth()] + ' ' + date.getDate()
      },
      labels: {
        known: 'known', since: 'when it was true', question: 'shares on {since}, as known {known}',
        note: 'a Nov 24 fix never erases the old answer',
      },
    }`,
    patches: [],
  },
  {
    ...shared,
    name: 'deploy-order',
    canvas: 'dp',
    module: '/src/effects/deploy-order/engine.ts',
    params: JSON.stringify({
      files: FILES,
      labels: {
        title: 'tables first, then the views on top',
        count: '{done} of {total}',
        note: 'the order comes from what each file needs',
      },
    }),
    patches: [],
  },
]
