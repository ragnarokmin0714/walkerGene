import { ease, mix, perFrame, smooth } from '../core/math'
import { translucent, type Pen } from '../core/pen'
import type { Point } from '../core/types'

/** 十個節點：左右交錯，由上往下 */
const PLACES: readonly Point[] = [
  [191, 108], [444, 108], [85, 209], [552, 209], [46, 351], [592, 351], [85, 492], [552, 492], [191, 593], [444, 593],
]
const COLORS = ['#ffb48a', '#9fdcea', '#ffd27a', '#5fe0c0', '#7cc4ec', '#f5c56b', '#9dbcf0', '#ff93ac', '#8fe0c8', '#b9abe6']
const LAST_ROW = 4
/** 線束從畫面邊緣的這個高度進來，每一列隔多遠 */
const PORT = { first: 62, pitch: 143, inset: 6 }
/** 最上面與最下面的線束要彎多少，才不會壓到別的東西 */
const BOW = [44, 0, 0, 0, -52]
const STRANDS = 8
const STEPS = 26
/** 會有光點跑過去的那一條 */
const LEAD = 3
/** 節點方塊的半寬 */
const HALF = 14
/** 每隔幾秒換下一個節點亮起來 */
const STAY = 5
const FOLLOW = perFrame(0.06)
const WHITE = '#fff'

interface Bundle {
  from: Point
  to: Point
  row: number
  color: string
  /** 亮了幾成 */
  lit: number
}

/** 一束八條線，中間鼓起來；其中一條有兩個光點往節點跑 */
function drawBundle(pen: Pen, { from, to, row, color, lit }: Bundle, order: number, time: number) {
  for (let j = 0; j < STRANDS; j++) {
    const spread = (j - 3.5) * (1 + 0.6 * Math.sin(time * 1.3 + j + order)) * 1.5
    const points = Array.from({ length: STEPS + 1 }, (_, k): Point => {
      const u = k / STEPS
      const belly = Math.sin(Math.PI * u)
      const ripple = row % LAST_ROW ? 7 * Math.sin(u * 6 + time * 1.2) * belly : 0

      return [
        from[0] + (to[0] - from[0]) * u,
        mix(from[1], to[1], smooth(u)) + BOW[row] * belly * (1 - 0.35 * u) + spread * belly + ripple,
      ]
    })

    pen.poly(points, translucent(color, 0.13 + 0.32 * lit), j === LEAD ? 1.8 : 0.8)
    if (j !== LEAD) continue

    for (const offset of [0, 0.5]) {
      const at = (time * (0.35 + lit * 0.4) + offset + order * 0.17) % 1 * STEPS
      const [a, b] = [points[Math.floor(at)], points[Math.min(STEPS, Math.floor(at) + 1)]]
      const [x, y] = [mix(a[0], b[0], at % 1), mix(a[1], b[1], at % 1)]

      pen.glow(x, y, 8 + lit * 8, color, 0.9)
      pen.disc(x, y, 1.7, WHITE)
    }
  }
}

/** 亮起來的節點往中心拉三條弧線 */
function drawBeams({ ctx }: Pen, [x, y]: Point, center: Point, { color, lit }: Pick<Bundle, 'color' | 'lit'>, time: number) {
  for (let j = -1; j <= 1; j++) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(mix(x, center[0], 0.5) + j * 16, mix(y, center[1], 0.5) + 22 * Math.sin(time + j), ...center)
    ctx.strokeStyle = translucent(color, 0.5 * lit)
    ctx.lineWidth = 1.2
    ctx.stroke()
  }
}

/** 外圈的節點：線束從畫面兩側連進來，每隔幾秒換一個亮起來 */
export function createNodes(pen: Pen, names: readonly string[]) {
  const nodes = names.slice(0, PLACES.length).map((name, i) => ({ name, at: PLACES[i], color: COLORS[i], lit: 0 }))
  let clock = 0

  return {
    advance: (dt: number, still: boolean) => {
      clock += dt
      const active = Math.floor(clock / STAY) % Math.max(1, nodes.length)

      nodes.forEach((node, i) => {
        const goal = i === active ? 1 : 0

        node.lit = still ? goal : ease(node.lit, goal, dt, FOLLOW)
      })
    },
    /** edges 是畫面左右兩側的位置 */
    drawBundles: (center: Point, edges: Point, time: number) => {
      nodes.forEach(({ at, color, lit }, i) => {
        const isLeft = i % 2 === 0
        const row = i >> 1
        const from: Point = [
          edges[isLeft ? 0 : 1], PORT.first + row * PORT.pitch + (row % LAST_ROW ? 0 : PORT.inset),
        ]

        drawBundle(pen, { from, to: [at[0] + (isLeft ? -HALF : HALF), at[1]], row, color, lit }, i, time)
        if (lit > 0.03) drawBeams(pen, at, center, { color, lit }, time)
      })
    },
    drawLabels: () => {
      for (const { name, at: [x, y], color, lit } of nodes) {
        if (!name) continue

        pen.box([x - HALF, y - 10, HALF * 2, 20], { fill: '#05060c', radius: 0 })
        pen.box([x - HALF, y - 10, HALF * 2, 20], { fill: translucent(color, lit), stroke: color, radius: 0, lineWidth: 1.2 })
        pen.text(name, x, y + 4, { size: 11, color: lit > 0.5 ? '#0b0c12' : color, align: 'center', weight: 700 })
      }
    },
  }
}
