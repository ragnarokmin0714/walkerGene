import { CHIMNEY, GABLES, TOP_1, TOP_2, type Corner, type Gable, type Side, type Spot } from './data'

/** 從外面正對著房子的一面看 */
export interface Facing {
  /** 橫向位置，從左到右 */
  across: (spot: readonly number[]) => number
  /** 離觀眾多近 */
  near: (spot: readonly number[]) => number
  /** 往外的方向 */
  out: Spot
  /** 立面圖上地面線的起點與終點 */
  ground: Spot
}

export const FACING: Record<Side, Facing> = {
  S: { across: ([x]) => x, near: ([, y]) => -y, out: [0, -1], ground: [-3, 104] },
  E: { across: ([, y]) => y, near: ([x]) => x, out: [1, 0], ground: [-9, 58] },
  N: { across: ([x]) => 100 - x, near: ([, y]) => y, out: [0, 1], ground: [-4, 103] },
  W: { across: ([, y]) => 41 - y, near: ([x]) => -x, out: [-1, 0], ground: [-17, 50] },
}

/** 三個角決定的平面朝哪個方向 */
export function normal(a: Corner, b: Corner, c: Corner): Corner {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
  const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
  const [x, y, z] = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
  const length = Math.hypot(x, y, z)

  return [x / length, y / length, z / length]
}

/** 屋脊沿著 x：牆在 ys 的兩端，屋頂從 xs 的一端到另一端 */
function ridgeX(ys: Spot, top: number, rise: number, xs: Spot, eave = 1.5): Corner[][] {
  const ridge = (ys[0] + ys[1]) / 2
  const high = top + (ridge - ys[0]) * rise
  const low = top - eave * rise

  return [
    [[xs[0], ys[0] - eave, low], [xs[1], ys[0] - eave, low], [xs[1], ridge, high], [xs[0], ridge, high]],
    [[xs[0], ridge, high], [xs[1], ridge, high], [xs[1], ys[1] + eave, low], [xs[0], ys[1] + eave, low]],
  ]
}

/** 屋脊沿著 y：牆在 xs 的兩端，屋頂從 ys 的一端到另一端 */
function ridgeY(xs: Spot, top: number, rise: number, ys: Spot, eave = 0.9): Corner[][] {
  const ridge = (xs[0] + xs[1]) / 2
  const high = top + (ridge - xs[0]) * rise
  const low = top - eave * rise

  return [
    [[xs[0] - eave, ys[0], low], [ridge, ys[0], high], [ridge, ys[1], high], [xs[0] - eave, ys[1], low]],
    [[ridge, ys[0], high], [xs[1] + eave, ys[0], low], [xs[1] + eave, ys[1], low], [ridge, ys[1], high]],
  ]
}

/** 主臥室那一側的四坡屋頂 */
function hipped(): Corner[][] {
  const low = TOP_1 - 0.68
  const high = low + 20 * 0.45

  return [
    [[-1.5, 8.5, low], [18.5, 28.5, high], [-1.5, 48.5, low]],
    [[-1.5, 8.5, low], [20, 8.5, low], [20, 28.5, high], [18.5, 28.5, high]],
    [[-1.5, 48.5, low], [18.5, 28.5, high], [20, 28.5, high], [20, 48.5, low]],
  ]
}

/** 前八片是二樓的屋頂 */
export const UPPER_PLANES = 8

/** 每一片屋頂：從上方看逆時針的轉角 */
export const ROOF: readonly (readonly Corner[])[] = [
  ...ridgeX([0, 41], TOP_2, 0.712, [19.1, 67.9]),
  ...ridgeY([20, 34], TOP_2, 0.75, [-1.3, 8.4]),
  ...ridgeY([52, 67], TOP_2, 0.75, [-1.3, 8.8]),
  ...ridgeY([23, 40], TOP_2, 0.62, [33, 44.4]),
  ...hipped(),
  ...ridgeY([4, 16], TOP_1, 0.7, [6.8, 19]),
  ...ridgeX([-6, 37], TOP_1, 0.69, [67, 86.9]),
  ...ridgeY([67.6, 86], TOP_1, 0.6, [-7.4, 3]),
  ...ridgeX([-2, 21.5], TOP_1, 0.8, [86, 100.9]),
  [[33.6, -6.4, 9.4], [52.4, -6.4, 9.4], [52.4, 2, 12.2], [33.6, 2, 12.2]],
  ...ridgeY([34.6, 42.2], TOP_1, 0.62, [-7.1, 0], 0.8),
  [[42.2, 41, 13.4], [67.8, 41, 13.4], [67.8, 55, 9.4], [42.2, 55, 9.4]],
]

export const ROOF_NORMALS = ROOF.map(([a, b, c]) => normal(a, b, c))

/** 山牆的三個角：沿著牆的位置與高度 */
export function gablePoints([, , from, to, base, rise]: Gable): [Spot, Spot, Spot] {
  const middle = (from + to) / 2

  return [[from, base], [to, base], [middle, base + (middle - from) * rise]]
}

/** 山牆上的一點在平面的哪裡；out 是往外多少 */
export function onGable([side, wall]: Gable, along: number, out = 0): Spot {
  if (side === 'S') return [along, wall - out]

  if (side === 'N') return [along, wall + out]

  return side === 'E' ? [wall + out, along] : [wall - out, along]
}

export const gablesOn = (side: Side): Gable[] => GABLES.filter((gable) => gable[0] === side)

/** 煙囪在平面上的四個角 */
export const CHIMNEY_OUTLINE: readonly Spot[] = [
  [CHIMNEY.x0, CHIMNEY.y0], [CHIMNEY.x1, CHIMNEY.y0], [CHIMNEY.x1, CHIMNEY.y1], [CHIMNEY.x0, CHIMNEY.y1],
]
