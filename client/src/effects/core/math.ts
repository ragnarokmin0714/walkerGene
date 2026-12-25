/** 特效共用的數學工具 */
export const TAU = Math.PI * 2

export const clamp = (value: number, low = 0, high = 1): number => {
  if (value < low) return low

  return value > high ? high : value
}

/** 線性內插：k = 0 為 a，k = 1 為 b */
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k

/** 以時間常數 tau 逐步靠近目標；與畫面更新率無關 */
export const ease = (from: number, to: number, dt: number, tau: number): number =>
  from + (to - from) * (1 - Math.exp(-dt / tau))

/** 「每格靠近幾成」換成 ease 用的時間常數；以每秒 60 格為準 */
export const perFrame = (share: number): number => -1 / (60 * Math.log(1 - share))

export const smooth = (k: number): number => k * k * (3 - 2 * k)

/** 三個正弦疊成的平滑起伏，範圍約 -1 到 1 */
export const wave = (x: number, seed = 0): number =>
  Math.sin(x * 1.3 + seed) * 0.5 +
  Math.sin(x * 2.9 + seed * 2.1) * 0.3 +
  Math.sin(x * 6.1 + seed * 3.7) * 0.2

/** 標準常態分布的累積機率：隨機值小於 x 的機會（多項式近似，誤差小於千萬分之一） */
export const normalCdf = (x: number): number => {
  const t = 1 / (1 + 0.2316419 * Math.abs(x))
  const tail = 0.3989423 * Math.exp(-x * x / 2) * t * (0.3193815 + t * (-0.3565638 + t * (
    1.781478 + t * (-1.821256 + t * 1.330274))))

  return x > 0 ? 1 - tail : tail
}
