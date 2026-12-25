/** 複數：[實部, 虛部] */
export type Complex = readonly [number, number]

export const real = (value: number): Complex => [value, 0]
export const plus = ([a, b]: Complex, [c, d]: Complex): Complex => [a + c, b + d]
export const minus = ([a, b]: Complex, [c, d]: Complex): Complex => [a - c, b - d]
export const times = ([a, b]: Complex, [c, d]: Complex): Complex => [a * c - b * d, a * d + b * c]
export const scaled = ([a, b]: Complex, k: number): Complex => [a * k, b * k]

export const over = ([a, b]: Complex, [c, d]: Complex): Complex => {
  const size = c * c + d * d

  return [(a * c + b * d) / size, (b * c - a * d) / size]
}

export const root = ([a, b]: Complex): Complex => {
  const size = Math.hypot(a, b)

  return [Math.sqrt((size + a) / 2), (b < 0 ? -1 : 1) * Math.sqrt(Math.max(0, (size - a) / 2))]
}

export const exponential = ([a, b]: Complex): Complex => {
  const size = Math.exp(a)

  return [size * Math.cos(b), size * Math.sin(b)]
}

export const logarithm = ([a, b]: Complex): Complex => [Math.log(Math.hypot(a, b)), Math.atan2(b, a)]
