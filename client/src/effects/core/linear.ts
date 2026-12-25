/** 統計類特效共用的線性代數；矩陣是一列一列的陣列 */
export type Vector = ArrayLike<number>
export type Matrix = readonly Vector[]

/** n × n 的矩陣，每一格由 value 決定 */
export const square = (n: number, value: (row: number, column: number) => number): number[][] =>
  Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_unused, j) => value(i, j)))

/** 把對稱矩陣拆成下三角矩陣乘上自己的轉置（Cholesky 分解） */
export function factor(matrix: Matrix): Float64Array[] {
  const n = matrix.length
  const lower = Array.from({ length: n }, () => new Float64Array(n))

  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = matrix[i][j]

      for (let k = 0; k < j; k++) sum -= lower[i][k] * lower[j][k]
      lower[i][j] = i === j ? Math.sqrt(Math.max(sum, 1e-10)) : sum / lower[j][j]
    }
  }

  return lower
}

/** 解 lower · x = b */
export function solveLower(lower: Matrix, b: Vector): Float64Array {
  const x = new Float64Array(lower.length)

  for (let i = 0; i < x.length; i++) {
    let sum = b[i]

    for (let k = 0; k < i; k++) sum -= lower[i][k] * x[k]
    x[i] = sum / lower[i][i]
  }

  return x
}

/** 解 lowerᵀ · x = b */
export function solveUpper(lower: Matrix, b: Vector): Float64Array {
  const x = new Float64Array(lower.length)

  for (let i = x.length - 1; i >= 0; i--) {
    let sum = b[i]

    for (let k = i + 1; k < x.length; k++) sum -= lower[k][i] * x[k]
    x[i] = sum / lower[i][i]
  }

  return x
}

/** lower · z：把互不相關的亂數變成彼此有關聯的亂數 */
export function correlate(lower: Matrix, z: Vector): Float64Array {
  const x = new Float64Array(lower.length)

  for (let i = 0; i < x.length; i++) {
    for (let k = 0; k <= i; k++) x[i] += lower[i][k] * z[k]
  }

  return x
}

const SWEEPS = 9

/** 轉動第 p、q 兩個方向，讓矩陣在 (p, q) 那一格變成 0 */
function rotate(matrix: Float64Array[], vectors: Float64Array[], p: number, q: number) {
  const n = matrix.length
  const theta = (matrix[q][q] - matrix[p][p]) / (2 * matrix[p][q])
  const t = (theta < 0 ? -1 : 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1))
  const c = 1 / Math.sqrt(t * t + 1)
  const s = t * c

  for (const rows of [matrix, vectors]) {
    for (let k = 0; k < n; k++) {
      const [x, y] = [rows[k][p], rows[k][q]]

      rows[k][p] = c * x - s * y
      rows[k][q] = s * x + c * y
    }
  }

  for (let k = 0; k < n; k++) {
    const [x, y] = [matrix[p][k], matrix[q][k]]

    matrix[p][k] = c * x - s * y
    matrix[q][k] = s * x + c * y
  }
}

/** 對稱矩陣的特徵值（由大到小）與對應的特徵向量（循環 Jacobi 法） */
export function eigen(source: Matrix): { values: number[], vectors: number[][] } {
  const n = source.length
  const matrix = source.map((row) => Float64Array.from(row))
  const vectors = Array.from({ length: n }, (_, i) => Float64Array.from({ length: n }, (_unused, j) => Number(i === j)))

  for (let sweep = 0; sweep < SWEEPS; sweep++) {
    let rest = 0

    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        rest += matrix[p][q] ** 2
        if (Math.abs(matrix[p][q]) >= 1e-9) rotate(matrix, vectors, p, q)
      }
    }

    if (rest < 1e-12) break
  }

  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => matrix[b][b] - matrix[a][a])

  return {
    values: order.map((i) => matrix[i][i]),
    vectors: order.map((i) => vectors.map((row) => row[i])),
  }
}
