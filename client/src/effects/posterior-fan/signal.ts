import type { Random } from '../core/random'

/** 留著幾步的歷史 */
const HISTORY = 300
/** 每一步有多少機會開始中斷，一次中斷幾步 */
const GAP = { chance: 0.025, from: 4, to: 8 }
const ROOT3 = Math.sqrt(3)

/** 相隔 distance 步的兩點有多像（Matérn 3/2 核函數），1 是一樣 */
export function kernel(distance: number, length: number): number {
  const reach = ROOT3 * Math.abs(distance) / length

  return (1 + reach) * Math.exp(-reach)
}

/** 同一個核函數寫成「高度和斜率」的遞推：走一步要乘的矩陣，以及這一步新增的變化 */
function transition(length: number) {
  const rate = ROOT3 / length
  const decay = Math.exp(-rate)
  const power = rate * rate
  const [a, b, c, d] = [decay * (1 + rate), decay, -decay * power, decay * (1 - rate)]

  return {
    a, b, c, d, rate, power,
    q11: 1 - (a * a + b * b * power),
    q12: -(a * c + b * d * power),
    q22: power - (c * c + d * d * power),
  }
}

/** 看不到的走勢，以及偶爾會中斷的量測 */
export function createSignal(random: Random, length: number, noise: number) {
  const { a, b, c, d, rate, q11, q12, q22 } = transition(length)
  const l11 = Math.sqrt(q11)
  const l21 = q12 / l11
  const l22 = Math.sqrt(Math.max(0, q22 - l21 * l21))
  let height = random.gauss()
  let slope = random.gauss() * rate
  let gap = 0
  const truth: number[] = []
  /** 中斷的那幾步是 null */
  const quotes: (number | null)[] = []

  const step = () => {
    const [push, twist] = [random.gauss(), random.gauss()]
    const next = a * height + b * slope + l11 * push

    slope = c * height + d * slope + l21 * push + l22 * twist
    height = next
    if (gap > 0) gap--
    else if (random.next() < GAP.chance) gap = Math.floor(random.range(GAP.from, GAP.to))
    truth.push(height)
    quotes.push(gap ? null : height + noise * random.gauss())

    if (truth.length > HISTORY) {
      truth.shift()
      quotes.shift()
    }
  }

  return { step, truth, quotes }
}

/** 假設走勢有這麼平滑、量測有這麼多雜訊，看到這些點的機會有多大（取對數）；逐點更新，不必解大矩陣 */
export function logLikelihood(quotes: readonly (number | null)[], length: number, noise: number): number {
  const { a, b, c, d, power, q11, q12, q22 } = transition(length)
  let [height, slope] = [0, 0]
  let [p, q, r] = [1, 0, power]
  let total = 0

  for (const quote of quotes) {
    const [u, v] = [a * p + b * q, a * q + b * r]
    const [w, x] = [c * p + d * q, c * q + d * r];

    [height, slope] = [a * height + b * slope, c * height + d * slope];
    [p, q, r] = [u * a + v * b + q11, u * c + v * d + q12, w * c + x * d + q22]

    if (quote !== null) {
      const spread = p + noise * noise
      const miss = quote - height
      const [gainHeight, gainSlope] = [p / spread, q / spread]

      total -= 0.5 * (Math.log(spread) + miss * miss / spread)
      height += gainHeight * miss
      slope += gainSlope * miss
      r -= gainSlope * q
      q -= gainHeight * q
      p -= gainHeight * p
    }
  }

  return total
}
