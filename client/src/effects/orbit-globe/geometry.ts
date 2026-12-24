/** 軌道球用到的 3D 幾何：正二十面體細分、旋轉矩陣、球面取點 */
export type Vec3 = readonly [number, number, number]

export type Mat3 = readonly [
  number, number, number,
  number, number, number,
  number, number, number,
]

export interface Mesh {
  vertices: Vec3[]
  faces: Vec3[]
  edges: [number, number][]
}

export const normalize = ([x, y, z]: Vec3): Vec3 => {
  const length = Math.hypot(x, y, z)

  return [x / length, y / length, z / length]
}

const PHI = (1 + Math.sqrt(5)) / 2

const ICO_VERTICES: readonly Vec3[] = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
]

const ICO_FACES: readonly Vec3[] = [
  [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
  [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
  [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
  [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
]

const EDGE_BASE = 1e4

function collectEdges(faces: readonly Vec3[]): [number, number][] {
  const keys = new Set<number>()

  for (const [a, b, c] of faces) {
    for (const [p, q] of [[a, b], [b, c], [c, a]]) {
      keys.add(Math.min(p, q) * EDGE_BASE + Math.max(p, q))
    }
  }

  return [...keys].map((key) => [Math.floor(key / EDGE_BASE), key % EDGE_BASE])
}

/** 把正二十面體的每個面切成四個，重複 level 次 */
export function icosphere(level: number): Mesh {
  const vertices = ICO_VERTICES.map(normalize)
  let faces = [...ICO_FACES]

  for (let step = 0; step < level; step++) {
    const middles = new Map<number, number>()
    const middle = (a: number, b: number) => {
      const key = Math.min(a, b) * EDGE_BASE + Math.max(a, b)
      const known = middles.get(key)

      if (known !== undefined) return known

      const [p, q] = [vertices[a], vertices[b]]
      const index = vertices.push(normalize([
        (p[0] + q[0]) / 2,
        (p[1] + q[1]) / 2,
        (p[2] + q[2]) / 2,
      ])) - 1

      middles.set(key, index)

      return index
    }

    faces = faces.flatMap(([a, b, c]): Vec3[] => {
      const x = middle(a, b)
      const y = middle(b, c)
      const z = middle(c, a)

      return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]]
    })
  }

  return { vertices, faces, edges: collectEdges(faces) }
}

/** 依俯仰、偏航、滾轉（弧度）建立旋轉矩陣 */
export function rotation(pitch: number, yaw: number, roll: number): Mat3 {
  const a = Math.cos(yaw)
  const b = Math.sin(yaw)
  const c = Math.cos(pitch)
  const d = Math.sin(pitch)
  const e = Math.cos(roll)
  const f = Math.sin(roll)

  return [
    e * a + f * d * b, -f * c, -e * b + f * d * a,
    f * a - e * d * b, e * c, -f * b - e * d * a,
    c * b, d, c * a,
  ]
}

export const rotate = (m: Mat3, v: Vec3, scale = 1): Vec3 => [
  (m[0] * v[0] + m[1] * v[1] + m[2] * v[2]) * scale,
  (m[3] * v[0] + m[4] * v[1] + m[5] * v[2]) * scale,
  (m[6] * v[0] + m[7] * v[1] + m[8] * v[2]) * scale,
]

/** 讓球面上的點轉到正前方所需要的俯仰與偏航 */
export const facing = ([x, y, z]: Vec3): { pitch: number, yaw: number } => ({
  pitch: Math.atan2(y, Math.hypot(x, z)),
  yaw: Math.atan2(x, z),
})

const TEMPLATE_HUBS: readonly Vec3[] = [
  [-0.35, 0.62, 0.7], [0.86, 0.2, 0.46], [-0.78, -0.18, 0.6], [0.45, -0.62, 0.64],
  [0.28, 0.55, -0.78], [-0.55, -0.66, -0.5], [-0.05, -0.9, 0.42],
]

const GOLDEN_ANGLE = 2.399963

/** 七個以內用原設計的位置；更多時改用費氏球面平均分布 */
export function hubPositions(count: number): Vec3[] {
  if (count <= TEMPLATE_HUBS.length) return TEMPLATE_HUBS.slice(0, count).map(normalize)

  return Array.from({ length: count }, (_, i) => {
    const y = 1 - 2 * (i + 0.5) / count
    const radius = Math.sqrt(1 - y * y)

    return [Math.cos(i * GOLDEN_ANGLE) * radius, y, Math.sin(i * GOLDEN_ANGLE) * radius]
  })
}
