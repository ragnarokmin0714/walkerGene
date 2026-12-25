import { clamp, normalCdf } from '../core/math'
import type { Random } from '../core/random'

/** 一年有幾個交易日 */
const TRADING_DAYS = 252
/** 無風險利率，一年 4% */
const INTEREST = 0.04
/** 用最近幾天算起伏大小；畫面上留最近幾天 */
const WINDOW = 22

export const HISTORY = 80

/** 買權的理論價（Black–Scholes），以及股價漲 1 元時它會漲多少；years 是離到期幾年 */
export function priceCall(price: number, strike: number, years: number, volatility: number) {
  const spread = volatility * Math.sqrt(years)
  const d = (Math.log(price / strike) + (INTEREST + volatility * volatility / 2) * years) / spread

  return {
    value: price * normalCdf(d) - strike * Math.exp(-INTEREST * years) * normalCdf(d - spread),
    delta: normalCdf(d),
  }
}

/** 樣本標準差換算成一年的幅度 */
function annualised(returns: readonly number[]): number {
  const mean = returns.reduce((sum, value) => sum + value, 0) / returns.length
  const variance = returns.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (returns.length - 1)

  return Math.sqrt(variance * TRADING_DAYS)
}

/** 每天一個收盤價；起伏的大小自己也會慢慢變大變小 */
export function createStock(random: Random, start: number) {
  const returns: number[] = []
  const volatilities: number[] = []
  let price = start
  let volatility = 0.26

  return {
    volatilities,
    now: () => ({ price, volatility: volatilities[volatilities.length - 1] }),
    nextDay: () => {
      volatility = clamp(
        volatility * Math.exp(0.09 * random.gauss() - 0.05 * Math.log(volatility / 0.28)), 0.15, 0.55,
      )

      const change = volatility / Math.sqrt(TRADING_DAYS) * random.gauss() + 0.0004 - 0.006 * Math.log(price / start)

      price *= Math.exp(change)
      returns.push(change)
      if (returns.length > WINDOW) returns.shift()
      if (returns.length < WINDOW) return

      volatilities.push(annualised(returns))
      if (volatilities.length > HISTORY) volatilities.shift()
    },
  }
}
