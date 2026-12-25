import { clamp } from '../core/math'
import { createPaperPen, PAPER } from '../core/paper'
import { translucent, type Pen } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createTicker } from '../core/ticker'
import type { LiveTilesParams } from './types'

/** 一塊磚的大小、每塊隔多遠；三欄兩列 */
const TILE = { width: 103, height: 86 }
const PITCH = { x: 111, y: 93 }
const COLUMNS = 3
const DESIGN = [PITCH.x * 2 + TILE.width, PITCH.y + TILE.height] as const
const BUBBLE = '#cfcab0'
const BUBBLE_INK = '#3a372c'

/** u 是這一輪走了幾成（0 到 1） */
type Scene = (pen: Pen, u: number, color: string) => void

/** 三個對話框依序出現 */
const chat: Scene = (pen, u, color) => {
  const bubble = (from: number, [x, y, width]: readonly [number, number, number], fill: string, ink: string) => {
    if (u < from) return

    pen.box([x, y, width, 14], { fill, radius: 7 })
    pen.rect(x + 7, y + 5.6, (width - 14) * clamp((u - from) * 6), 2.8, ink)
  }

  bubble(0.05, [8, 7, 50], BUBBLE, BUBBLE_INK)
  bubble(0.3, [56, 26, 37], color, '#fff')
  bubble(0.55, [9, 45, 54], BUBBLE, BUBBLE_INK)
}

const CODE = [70, 56, 47, 38, 25, 42, 44]
const CODE_COLORS = [PAPER.magenta, PAPER.green, PAPER.pink, '#6f7a1f']

/** 一行一行往下看程式 */
const review: Scene = (pen, u) => {
  const current = Math.floor(u * CODE.length)

  CODE.forEach((width, row) => {
    const y = 6 + row * 8
    const isRead = row <= current

    if (row === current) pen.rect(3, y - 2.5, 94, 8.5, translucent(PAPER.magenta, 0.25))
    pen.rect(8, y, 4, 4, isRead ? CODE_COLORS[row % 4] : '#b9b498')
    pen.rect(17, y, width, 4, row === current ? PAPER.pink : isRead ? '#8f8b72' : '#bdb89c')
  })
}

/** 三十格一格一格檢查，其中一格有問題 */
const scan: Scene = (pen, u) => {
  for (let i = 0; i < 30; i++) {
    const isDone = i / 30 < u * 1.1

    pen.rect(9 + i % 10 * 8.5, 8 + Math.floor(i / 10) * 13, 6.4, 9.6, isDone ? i === 18 ? PAPER.pink : PAPER.green : BUBBLE)
  }

  pen.rect(8, 50, 84 * Math.min(1, u * 1.1), 3, PAPER.green)
}

/** 三個步驟，走完一個換下一個 */
const flow: Scene = (pen, u) => {
  const step = Math.floor(u * 3)

  for (let i = 0; i < 3; i++) {
    const x = 20 + i * 31
    const isOn = i === step

    if (i) pen.line([x - 21, 29], [x - 10, 29], '#8f8b72')
    pen.ring(x, 29, isOn ? 12 : 9.5, isOn ? PAPER.wine : '#a9a58c', 1.2)
    if (isOn) pen.disc(x, 29, 8.8, PAPER.wine)
  }

  if (step < 2) pen.disc(30 + step * 31 + u * 3 % 1 * 11, 29, 2.4, PAPER.ink)
  pen.rect(11, 49, 19 + 60 * u, 3, PAPER.wine)
}

const TILES: readonly { color: string, draw: Scene }[] = [
  { color: PAPER.mint, draw: chat },
  { color: PAPER.magenta, draw: review },
  { color: PAPER.blue, draw: chat },
  { color: PAPER.green, draw: scan },
  { color: '#6f8a1f', draw: chat },
  { color: PAPER.wine, draw: flow },
]

export default defineSketch<LiveTilesParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 8)
  const pen = createPaperPen(ctx, env.fonts)
  let time = 0
  let current = 0
  const advance = createTicker(1.7, () => {
    current = random.index(TILES.length)
  })

  /** 磚的底與名稱；輪到的那一塊有外框 */
  const drawCard = (name: string, color: string, isOn: boolean) => {
    pen.box([0.5, 0.5, TILE.width - 1, TILE.height - 1], { fill: '#e2ddc2', stroke: '#d2cdb0' })
    if (isOn) pen.box([0.5, 0.5, TILE.width - 1, TILE.height - 1], { fill: translucent(color, 0.22), stroke: color, lineWidth: 1.5 })
    pen.text(name, 8, TILE.height - 8, { size: 9.7, weight: 600 })
    pen.rect(TILE.width - 13, TILE.height - 14, 5, 5, '#a9a68e')
  }

  return {
    design: DESIGN,
    frame: (_, dt) => {
      const { speed = 1, names = [] } = params()

      time += dt * speed
      advance(dt * speed)

      TILES.forEach(({ color, draw }, i) => {
        ctx.save()
        ctx.translate(i % COLUMNS * PITCH.x, Math.floor(i / COLUMNS) * PITCH.y)
        if (names[i]) drawCard(names[i], color, i === current)
        draw(pen, (time * 0.35 + i * 0.23) % 1, color)
        ctx.restore()
      })
    },
  }
})
