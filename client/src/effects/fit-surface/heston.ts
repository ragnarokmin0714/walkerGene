import { normalCdf } from '../core/math'
import { exponential, logarithm, minus, over, plus, real, root, scaled, times, type Complex } from './complex'

/**
 * Heston 模型：波動本身也會亂走，但總會被拉回長期的水準。
 * [現在的變異, 長期的變異, 波動自己晃多大, 波動和漲跌的相關]
 */
export type Shape = readonly [number, number, number, number]
/** 每個到期時間一列，每個履約價一欄 */
export type Surface = readonly (readonly number[])[]

/** 履約價離現價多遠（取對數），以及幾年到期 */
export const STRIKES = Array.from({ length: 9 }, (_, i) => -0.32 + i * 0.08)
export const MATURITIES = [0.08, 0.2, 0.4, 0.7, 1.1, 1.6, 2.2]

/** 波動被拉回長期水準的速度；固定不估計 */
const PULL = 2
/** 數值積分：切成幾段、每段多寬 */
const SLICE = 0.42
const SLICES = Array.from({ length: 72 }, (_, i) => (i + 0.5) * SLICE)

/** 特徵函數在頻率 u 的值，已經除以積分時的分母 */
function wave(u: number, years: number, [now, long, sway, link]: Shape): Complex {
  const b: Complex = [PULL - link * sway * 0.5, -link * sway * u]
  const d = root(plus(times(b, b), real(sway * sway * (u * u + 0.25))))
  const low = minus(b, d)
  const g = over(low, plus(b, d))
  const decay = exponential(scaled(d, -years))
  const rest = minus(real(1), times(g, decay))
  const drift = minus(scaled(low, years), scaled(minus(logarithm(rest), logarithm(minus(real(1), g))), 2))
  const start = times(low, over(minus(real(1), decay), rest))
  const [size, angle] = plus(scaled(drift, PULL * long / sway / sway), scaled(start, now / sway / sway))
  const height = Math.exp(size) / (u * u + 0.25)

  return [height * Math.cos(angle), height * Math.sin(angle)]
}

/** 由價格反推波動率：牛頓法，跑出範圍時改用對半切 */
function impliedVolatility(price: number, strike: number, years: number): number {
  const ratio = Math.exp(strike)
  const span = Math.sqrt(years)
  let [low, high, guess] = [0.02, 1.5, 0.3]

  for (let i = 0; i < 22; i++) {
    const d = -strike / (guess * span) + guess * span / 2
    const value = normalCdf(d) - ratio * normalCdf(d - guess * span)
    const slope = span * 0.39894 * Math.exp(-d * d / 2)
    const next = guess - (value - price) / slope

    if (value > price) high = guess
    else low = guess
    if (Math.abs(next - guess) < 1e-7) return next
    guess = next > low && next < high ? next : (low + high) / 2
  }

  return guess
}

/** 這組參數下，每個履約價和到期時間的隱含波動率 */
export function volatilitySurface(shape: Shape): number[][] {
  return MATURITIES.map((years) => {
    const waves = SLICES.map((u) => wave(u, years, shape))

    return STRIKES.map((strike) => {
      let sum = 0

      SLICES.forEach((u, i) => {
        sum += waves[i][0] * Math.cos(u * strike) + waves[i][1] * Math.sin(u * strike)
      })

      return impliedVolatility(1 - Math.exp(strike / 2) / Math.PI * sum * SLICE, strike, years)
    })
  })
}
