import type { Corner, Side } from './data'
import type { Color } from './furniture'

/** 編號要和著色器裡的一致 */
export const MATERIAL = {
  plain: 0, batten: 1, lap: 2, roof: 3, stone: 4, plank: 5, shake: 6, trim: 7, frame: 8, concrete: 9, door: 10,
  glass: 11,
} as const

/** 還沒上材質之前的顏色，以及材質編號 */
export type Paint = readonly [Color, number]

export const WHITE: Color = [0.93, 0.925, 0.91]

export interface Mesh {
  /** 每個頂點十個數字：位置 3、朝向 3、顏色 3、材質 1 */
  faces: number[]
  /** 描邊用的線段，兩個端點一組 */
  edges: number[]
}

interface BlockStyle {
  /** 小零件不描邊，描了會糊成一片 */
  isBare?: boolean
  /** 其中一面換成別的材質，例如外牆朝外那一面 */
  skin?: readonly [Side, number]
}

export const createMesh = (): Mesh => ({ faces: [], edges: [] })

/** 平的多邊形；out 是正面朝哪裡 */
export function addFace({ faces }: Mesh, points: readonly Corner[], out: Corner, [color, material]: Paint) {
  for (let i = 1; i < points.length - 1; i++) {
    for (const point of [points[0], points[i], points[i + 1]]) faces.push(...point, ...out, ...color, material)
  }
}

export function addEdges({ edges }: Mesh, points: readonly Corner[]) {
  points.forEach((point, i) => edges.push(...point, ...points[(i + 1) % points.length]))
}

/** 四邊對齊座標軸的方塊；from 與 to 是任意兩個對角，to 要比較高 */
export function addBlock(mesh: Mesh, from: Corner, to: Corner, paint: Paint, { isBare, skin }: BlockStyle = {}) {
  const [x0, x1] = [Math.min(from[0], to[0]), Math.max(from[0], to[0])]
  const [y0, y1] = [Math.min(from[1], to[1]), Math.max(from[1], to[1])]
  const [z0, z1] = [from[2], to[2]]

  if (z1 - z0 < 0.001) return

  const low: Corner[] = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]]
  const high: Corner[] = [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]
  const side = (name: Side, i: number, out: Corner) => {
    const next = (i + 1) % 4

    addFace(
      mesh, [low[i], low[next], high[next], high[i]], out, skin?.[0] === name ? [paint[0], skin[1]] : paint,
    )
  }

  side('S', 0, [0, -1, 0])
  side('E', 1, [1, 0, 0])
  side('N', 2, [0, 1, 0])
  side('W', 3, [-1, 0, 0])
  addFace(mesh, high, [0, 0, 1], paint)
  addFace(mesh, [...low].reverse(), [0, 0, -1], paint)
  if (isBare) return

  addEdges(mesh, low)
  addEdges(mesh, high)
  low.forEach((corner, i) => mesh.edges.push(...corner, ...high[i]))
}
