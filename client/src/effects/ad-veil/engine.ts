import { clamp, ease, smooth, TAU } from '../core/math'
import { createPaperPen, PAPER } from '../core/paper'
import { translucent, type Pen } from '../core/pen'
import { createRandom, type Random } from '../core/random'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import type { AdVeilParams } from './types'

const DESIGN = [300, 372] as const
const [WIDTH, HEIGHT] = DESIGN
/** 瀏覽器上面那一條，和網頁從哪裡開始 */
const BAR = 34
const TOP = BAR + 10
const GAP = 10
const LEFT = 12
const INNER = WIDTH - LEFT * 2
/** 掃過一頁要幾秒、掃完停幾秒、換頁滑多久 */
const SWEEP = 5.2
const REST = 2.4
const TURN = 0.7
/** 一塊廣告結成玻璃、縮掉，各幾秒 */
const FREEZE = 0.55
const FOLD = 0.5
const AD_COLORS = [PAPER.magenta, '#e0a02a', PAPER.blue, PAPER.wine]

type Kind = 'title' | 'text' | 'photo' | 'ad'

interface Block {
  kind: Kind
  height: number
  /** 每一行多長 */
  lines: readonly number[]
  color: string
  /** 掃到之後過了幾秒；還沒掃到是 -1 */
  hit: number
}

const HEIGHTS: Record<Kind, readonly [number, number]> = { title: [22, 22], text: [34, 46], photo: [58, 72], ad: [38, 62] }
/** 每一頁的排法；廣告夾在文章中間 */
const LAYOUTS: readonly (readonly Kind[])[] = [
  ['ad', 'title', 'text', 'ad', 'photo', 'text', 'ad', 'text', 'title', 'text', 'photo'],
  ['title', 'photo', 'ad', 'text', 'text', 'ad', 'ad', 'text', 'photo', 'title', 'text'],
  ['ad', 'ad', 'title', 'text', 'photo', 'ad', 'text', 'title', 'text', 'text', 'photo'],
]

const createBlocks = (random: Random, page: number): Block[] => LAYOUTS[page % LAYOUTS.length].map((kind) => {
  const height = Math.round(random.range(...HEIGHTS[kind]))

  return {
    kind,
    height,
    lines: Array.from({ length: Math.floor(height / 11) }, () => random.range(0.72, 1)),
    color: random.pick(AD_COLORS),
    hit: -1,
  }
})

/** 現在還有多高：廣告結成玻璃之後縮到沒有 */
const heightOf = ({ height, hit }: Block): number => height * (1 - smooth(clamp((hit - FREEZE) / FOLD)))

/** 廣告：斜條紋、閃來閃去的邊框 */
function drawAd(pen: Pen, { color, height, hit }: Block, y: number, { time, label }: { time: number, label: string }) {
  const { ctx } = pen
  const visible = heightOf({ color, height, hit, kind: 'ad', lines: [] })

  if (visible < 1) return

  pen.clip([LEFT, y, INNER, visible], () => {
    pen.rect(LEFT, y, INNER, height, translucent(color, 0.28))
    ctx.beginPath()
    for (let x = -height; x < INNER; x += 16) {
      const at = LEFT + x + time * 14 % 16

      ctx.moveTo(at, y + height)
      ctx.lineTo(at + height, y)
    }

    ctx.strokeStyle = translucent(color, 0.45)
    ctx.lineWidth = 5
    ctx.stroke()
    pen.box([WIDTH / 2 - 26, y + height / 2 - 10, 52, 20], { fill: color, radius: 2 })
    pen.text(label, WIDTH / 2, y + height / 2 + 4, { size: 11, align: 'center', color: '#fff', weight: 800 })
    if (hit < 0) {
      if (time % 0.8 < 0.45) pen.box([LEFT + 1, y + 1, INNER - 2, height - 2], { stroke: color, radius: 0, lineWidth: 2 })

      return
    }

    drawGlass(pen, y, height, clamp(hit / FREEZE))
  })
}

/** 一格一格六角形的玻璃，從左到右結起來 */
function drawGlass(pen: Pen, y: number, height: number, share: number) {
  const size = 11
  const [across, down] = [size * 1.5, size * Math.sqrt(3)]

  for (let column = 0; column * across < INNER * share * 1.15; column++) {
    for (let row = -1; row * down < height + down; row++) {
      const [cx, cy] = [LEFT + column * across, y + row * down + column % 2 * down / 2]
      const corners = Array.from({ length: 6 }, (_, i) => [cx + size * Math.cos(i * TAU / 6), cy + size * Math.sin(i * TAU / 6)] as const)

      pen.area(corners, 'rgba(214,236,232,.93)')
      pen.poly([...corners, corners[0]], 'rgba(28,128,93,.42)', 1)
    }
  }
}

/** 文章：標題、內文、照片 */
function drawBlock(pen: Pen, { kind, height, lines }: Block, y: number) {
  if (kind === 'title') {
    pen.rect(LEFT, y + 4, INNER * lines[0] * 0.72, 11, PAPER.ink)
  } else if (kind === 'photo') {
    pen.box([LEFT, y, INNER, height], { fill: '#d9d4b8', radius: 1 })
    pen.disc(LEFT + INNER - 34, y + 18, 8, '#f0c44c')
    pen.area([[LEFT, y + height], [LEFT + 70, y + 20], [LEFT + 120, y + height - 14], [LEFT + 165, y + 28], [LEFT + INNER, y + height]], '#8fae86')
  } else {
    lines.forEach((line, i) => pen.rect(LEFT, y + 3 + i * 11, INNER * line, 5, '#b9b49a'))
  }
}

function drawBrowser(pen: Pen, count: number, bump: number, label: string) {
  pen.rect(0, 0, WIDTH, BAR, '#e2ddc2')
  pen.line([0, BAR], [WIDTH, BAR], 'rgba(74,68,40,.4)')
  ;[PAPER.wine, '#e0a02a', PAPER.green].forEach((color, i) => pen.disc(14 + i * 13, BAR / 2, 4, color))
  pen.box([58, 9, 112, 16], { fill: PAPER.sheet, stroke: 'rgba(74,68,40,.25)', radius: 8 })
  pen.box([WIDTH - 118 - bump * 2, 7 - bump * 2, 108 + bump * 4, 20 + bump * 4], { fill: PAPER.green, radius: 3 })
  pen.text(fill(label, { count }), WIDTH - 64, 21, { size: 10.5, align: 'center', color: '#fff', weight: 800 })
}

export default defineSketch<AdVeilParams>(({ ctx, env, initial, params }) => {
  const pen = createPaperPen(ctx, env.fonts)
  const random = createRandom(initial.seed ?? 4)
  let page = 0
  let blocks = createBlocks(random, page)
  let time = 0
  let clock = 0
  let count = 0
  let bump = 0

  const turnPage = () => {
    page++
    clock = 0
    blocks = createBlocks(random, page)
  }

  return {
    design: DESIGN,
    settle: 3.2,
    frame: (_, dt) => {
      const { speed = 1, labels: { ad = '', count: label = '' } = {} } = params()
      const step = dt * speed

      time += dt
      clock += step
      bump = ease(bump, 0, dt, 0.18)
      if (clock > TURN + SWEEP + REST) turnPage()

      const line = TOP + (HEIGHT - TOP) * clamp((clock - TURN) / SWEEP)
      const slide = (1 - smooth(clamp(clock / TURN))) * WIDTH
      let y = TOP

      pen.box([0.5, 0.5, WIDTH - 1, HEIGHT - 1], { fill: PAPER.sheet, stroke: 'rgba(74,68,40,.4)', radius: 0 })
      pen.clip([1, BAR, WIDTH - 2, HEIGHT - BAR - 1], () => {
        ctx.translate(slide, 0)
        for (const block of blocks) {
          const height = heightOf(block)

          if (block.kind === 'ad') {
            if (block.hit >= 0) block.hit += step
            else if (clock > TURN && line > y + height * 0.6 && y < HEIGHT) {
              block.hit = 0
              count++
              bump = 1
            }

            drawAd(pen, block, y, { time, label: ad })
          } else if (y < HEIGHT) drawBlock(pen, block, y)
          y += height + (block.kind === 'ad' ? GAP * height / block.height : GAP)
        }
      })
      if (clock > TURN && clock < TURN + SWEEP) {
        pen.rect(1, line - 26, WIDTH - 2, 26, translucent(PAPER.mint, 0.12))
        pen.rect(1, line, WIDTH - 2, 2, PAPER.mint)
      }

      drawBrowser(pen, count, bump, label)
    },
  }
})
