import type { RankItem } from '@/effects/rank-table/types'
import type { TreeGroup } from '@/effects/tree-map/types'
import type { YieldFrame } from '@/effects/yield-curve/types'

/** 市場那幾件用的資料。公司、價格和利率全部是編的 */

type Sector = 'tech' | 'consumer' | 'finance' | 'health' | 'industry'

/** 公司與它的大小；大小只看彼此的比例 */
const COMPANIES: Record<Sector, Record<string, number>> = {
  tech: {
    NOVA: 118, APEX: 104, MERI: 92, ORBI: 88, AVIO: 44, MIRA: 42, MOSS: 24, ARGO: 23, ORLA: 13, CIRO: 11, PLUM: 11,
    NIMB: 9, IRIS: 8, CRUX: 6,
  },
  consumer: { BAZR: 72, TERA: 43, WILD: 34, COVE: 15, HOMA: 12, PINE: 11, KOLA: 10, MNCH: 7 },
  finance: { BROK: 32, JUNO: 26, VANT: 20, MASQ: 15, BANC: 11, GUIL: 8 },
  health: { LYRA: 26, JADE: 16, ABLE: 14, UNIT: 9 },
  industry: { OXEN: 18, CREV: 10, GEAR: 10, CATO: 8, RAIL: 7 },
}

/** 漲跌地圖：五個行業，名稱照目前的語言 */
export const sectorsOf = (names: Record<Sector, string>): TreeGroup[] =>
  Object.entries(COMPANIES).map(([sector, items]) => ({ name: names[sector as Sector], items: Object.entries(items) }))

/** 即時排行：開始的價格，以及一天通常漲跌幾 % */
export const RANKED: readonly RankItem[] = [
  { name: 'NOVA', price: 138, swing: 2.5 },
  { name: 'ARGO', price: 482, swing: 3 },
  { name: 'MERI', price: 461, swing: 1.3 },
  { name: 'TERA', price: 392, swing: 2.9 },
  { name: 'JUNO', price: 307, swing: 1.2 },
  { name: 'OXEN', price: 157, swing: 1.3 },
  { name: 'LYRA', price: 331, swing: 1 },
  { name: 'APEX', price: 342, swing: 1.3 },
  { name: 'MIRA', price: 731, swing: 1.7 },
]

/** 利率曲線走過的五個階段，以及走到下一個階段要幾步 */
const STAGES = [
  ['calm', [1.4, 2.1, 2.6, 3.1], 14],
  ['rising', [3.4, 3.5, 3.6, 3.8], 14],
  ['inverted', [5.3, 4.4, 4.1, 4.2], 18],
  ['falling', [3.6, 3.5, 3.8, 4.3], 14],
  ['recovered', [2.2, 2.9, 3.5, 4.1], 1],
] as const

export const stagesOf = (names: Record<(typeof STAGES)[number][0], string>): YieldFrame[] =>
  STAGES.map(([stage, rates, steps]) => ({ name: names[stage], rates, steps }))
