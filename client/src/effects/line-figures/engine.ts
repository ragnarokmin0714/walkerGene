import { ease, perFrame } from '../core/math'
import { createPen, translucent, type Pen } from '../core/pen'
import { createRandom, type Random } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createEmber, createMeridian, createSynapse, relief, zenith } from './deep'
import { chroma, helix, infinity, iris, silk } from './flat'
import type { Figure } from './space'
import type { FigureName, LineFiguresParams } from './types'
import type { Vec3 } from '../core/earth'

/** 每張圖的顏色；順序就是排列的順序 */
const COLORS: Record<FigureName, string> = {
  chroma: '#ffb48a',
  silk: '#9fdcea',
  relief: '#ffd27a',
  meridian: '#5fe0c0',
  synapse: '#7cc4ec',
  helix: '#f5c56b',
  ember: '#9dbcf0',
  infinity: '#ff93ac',
  iris: '#8fe0c8',
  zenith: '#b9abe6',
}
const ALL = Object.keys(COLORS) as FigureName[]
/** 一格的大小；圖在正中央 */
const CELL = [110, 104] as const
/** 每張圖亮幾秒；亮的時候動得比較快 */
const STAY = 5
const BOOST = 0.6
const FOLLOW = perFrame(0.06)

function createFigures(random: Random): Record<FigureName, Figure> {
  const cloud = Array.from({ length: 420 }, (): Vec3 => [random.gauss(), random.gauss(), random.gauss()])

  return {
    chroma,
    silk,
    relief,
    meridian: createMeridian(cloud),
    synapse: createSynapse(random),
    helix,
    ember: createEmber(cloud.slice(0, 220)),
    infinity,
    iris,
    zenith,
  }
}

/** 圓形的觀測鏡：格線、兩側的刻度、慢慢轉的弧線；lit 是亮了幾成 */
function drawScope(pen: Pen, color: string, lit: number, time: number) {
  const { ctx } = pen

  ctx.strokeStyle = 'rgba(150,155,175,.10)'
  ctx.lineWidth = 0.8
  ctx.beginPath()

  for (const at of [-18, 0, 18]) {
    ctx.moveTo(at, -46)
    ctx.lineTo(at, 46)
    ctx.moveTo(-46, at)
    ctx.lineTo(46, at)
  }

  ctx.stroke()

  for (const side of [-1, 1]) {
    for (let k = 0; k < 14; k++) {
      const y = k * 6.5 - 42

      pen.line([side * 52, y], [side * (k % 6 ? 50 : 47), y], 'rgba(190,190,200,.45)', 0.8)
    }
  }

  pen.ring(0, 0, 48, 'rgba(170,175,190,.38)', 0.8)

  for (let k = 0; k < 3; k++) {
    const from = time * (0.3 + k * 0.1) + k * 2

    pen.ring(0, 0, 48 + (k - 1) * 1.4, translucent(color, 0.35 + 0.5 * lit), 0.9, from, from + 0.8 + lit)
  }

  if (lit > 0.02) pen.glow(0, 0, 58, color, lit * 0.28)
}

/** 分成幾欄，每張圖才會最大 */
function columnsFor(count: number, width: number, height: number): number {
  const sizeOf = (columns: number) =>
    Math.min(width / (columns * CELL[0]), height / (Math.ceil(count / columns) * CELL[1]))
  let best = 1

  for (let columns = 2; columns <= count; columns++) if (sizeOf(columns) > sizeOf(best)) best = columns

  return best
}

export default defineSketch<LineFiguresParams>(({ ctx, env, initial, params }) => {
  const { seed = 21, figures = ALL } = initial
  const pen = createPen(ctx, { font: env.fonts.mono, size: 9, color: '#fff', glow: [[0.18, 'b3'], [0.45, '38']] })
  const draws = createFigures(createRandom(seed))
  const items = figures.map((name) => ({ color: COLORS[name], draw: draws[name], lit: 0, time: 0 }))
  let time = 0

  return {
    designWidth: (width, height) => {
      if (!height) return width

      const columns = columnsFor(items.length, width, height)

      return Math.max(columns * CELL[0], Math.ceil(items.length / columns) * CELL[1] * width / height)
    },
    frame: ({ width, height, still }, dt) => {
      const step = dt * (params().speed ?? 1)
      const columns = columnsFor(items.length, width, height)
      const rows = Math.ceil(items.length / columns)
      const [left, top] = [(width - columns * CELL[0]) / 2, (height - rows * CELL[1]) / 2]

      time += step

      const active = Math.floor(time / STAY) % items.length

      items.forEach((item, i) => {
        const goal = i === active ? 1 : 0
        const row = Math.floor(i / columns)
        // 最後一列沒有排滿時放在中間
        const spare = Math.max(0, (row + 1) * columns - items.length) / 2

        item.lit = still ? goal : ease(item.lit, goal, step, FOLLOW)
        item.time += step * (1 + item.lit * BOOST)
        ctx.save()
        ctx.translate(left + (i % columns + spare + 0.5) * CELL[0], top + (row + 0.5) * CELL[1])
        drawScope(pen, item.color, item.lit, time)
        item.draw(pen, item.time, item.color)
        ctx.restore()
      })
    },
  }
})
