import { clamp, mix, normalCdf } from '../core/math'

/** 表格的格數，以及橫軸的範圍；橫軸取 x = sinh(z)，尾巴才拉得夠遠 */
const CELLS = 1200
const REACH = 6.5
const LANCZOS = [
  76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953,
]

/** Gamma 函數的對數 */
export function logGamma(x: number): number {
  const base = x + 5.5
  const sum = LANCZOS.reduce((total, weight, i) => total + weight / (x + i + 1), 1.000000000190015)

  return (x + 0.5) * Math.log(base) - base + Math.log(2.5066282746310005 * sum / x)
}

/** Student t 分布：和鐘形很像，但極端的值出現得更頻繁；nu 越小尾巴越厚 */
export interface Student {
  logDensity: (x: number) => number
  /** 小於 x 的機會 */
  below: (x: number) => number
  /** 反過來：機會是 p 的時候，x 是多少 */
  quantile: (p: number) => number
}

function buildStudent(nu: number): Student {
  const scale = logGamma((nu + 1) / 2) - logGamma(nu / 2) - 0.5 * Math.log(nu * Math.PI)
  const logDensity = (x: number) => scale - (nu + 1) / 2 * Math.log(1 + x * x / nu)
  const places = new Float64Array(CELLS + 1)
  const chances = new Float64Array(CELLS + 1)
  let sum = 0
  let previous = 0

  for (let i = 0; i <= CELLS; i++) {
    const z = -REACH + 2 * REACH * i / CELLS
    const height = Math.exp(logDensity(Math.sinh(z))) * Math.cosh(z)

    places[i] = Math.sinh(z)
    sum += (height + previous) / 2 * (2 * REACH / CELLS)
    previous = height
    chances[i] = sum
  }

  for (let i = 0; i <= CELLS; i++) chances[i] /= sum

  return {
    logDensity,
    below: (x) => {
      const at = (Math.asinh(x) + REACH) / (2 * REACH) * CELLS
      const i = Math.floor(at)

      if (at <= 0) return 0

      return at >= CELLS ? 1 : mix(chances[i], chances[i + 1], at - i)
    },
    quantile: (p) => {
      let [low, high] = [0, CELLS]

      while (high - low > 1) {
        const middle = low + high >> 1

        if (chances[middle] < p) low = middle
        else high = middle
      }

      return mix(places[low], places[high], clamp((p - chances[low]) / (chances[high] - chances[low] || 1)))
    },
  }
}

const tables = new Map<string, Student>()

/** 同一個 nu 只算一次表 */
export function student(nu: number): Student {
  const key = nu.toFixed(2)
  const table = tables.get(key) ?? buildStudent(nu)

  tables.set(key, table)

  return table
}

/** 兩邊同時掉進最差的 p 裡的機會（厚尾巴），相關程度是 link */
export function jointTail(p: number, link: number, nu: number): number {
  const [one, other] = [student(nu), student(nu + 1)]
  const edge = one.quantile(p)
  let sum = 0

  for (let i = 0; i < 60; i++) {
    const z = Math.asinh(edge) - (i + 0.5) * 0.11
    const x = Math.sinh(z)
    const rest = other.below((edge - link * x) / Math.sqrt((nu + x * x) * (1 - link * link) / (nu + 1)))

    sum += Math.exp(one.logDensity(x)) * Math.cosh(z) * rest * 0.11
  }

  return sum
}

/** 同樣的問題，改用一般的鐘形來算 */
export function jointBell(p: number, link: number): number {
  let [low, high] = [-6, 6]

  for (let i = 0; i < 40; i++) {
    const middle = (low + high) / 2

    if (normalCdf(middle) < p) low = middle
    else high = middle
  }

  let sum = 0

  for (let i = 0; i < 80; i++) {
    const x = low - (i + 0.5) * 0.07

    sum += 0.3989423 * Math.exp(-x * x / 2) * normalCdf((low - link * x) / Math.sqrt(1 - link * link)) * 0.07
  }

  return sum
}

/** 一邊跌到底的時候，另一邊也跌到底的機會 */
export const tailLink = (nu: number, link: number): number =>
  2 * student(nu + 1).below(-Math.sqrt((nu + 1) * (1 - link) / (1 + link)))
