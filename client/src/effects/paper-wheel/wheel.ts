import { createLayer } from '../core/layer'
import { clamp, TAU } from '../core/math'
import { PAPER } from '../core/paper'
import type { Pen } from '../core/pen'
import type { Random } from '../core/random'

/** 印著字的那一圈：從哪裡到哪裡，以及最外面的尺有多寬 */
export const WHEEL = { inner: 300, outer: 400, ruler: 14 }

const BLOCK = { width: WHEEL.outer - WHEEL.inner - 12, height: 58 }
/** 一整圈幾塊字，以及準備幾種不同的版面 */
const BLOCKS = 34
const KINDS = 8
const TICKS = 720
/** 尺上每隔幾格換一次深淺 */
const SHADE_EVERY = 14

type Paint = (pen: Pen, print: Print) => void
interface Print {
  /** 這一塊用到的亂數，準備時就固定下來 */
  digits: string[]
  dots: readonly (readonly [number, number])[]
  words: readonly string[]
}

const small = { size: 4.1, color: PAPER.ink }

/** 一塊版面：左邊一欄字，右邊一小塊圖。輪流用四種排法 */
const LAYOUTS: readonly Paint[] = [
  (pen, { words, digits }) => {
    words.slice(0, 8).forEach((word, i) => pen.text(word.slice(0, 24), 4 + i % 3 * 3, 13 + i * 5.2, small))
    digits.slice(0, 6).forEach((value, i) => pen.text(value.slice(0, 5), 70, 13 + i * 5.2, { ...small, color: PAPER.dim }))
  },
  (pen, { digits, dots }) => {
    digits.slice(0, 9).forEach((value, i) => pen.text(value, 4, 12 + i * 5, { ...small, weight: 700 }))
    for (const [x, y] of dots) pen.rect(60 + x * 24, 8 + y * 40, 1.5, 1.5, PAPER.ink)
  },
  (pen, { words, digits }) => {
    words.slice(0, 7).forEach((word, i) => {
      pen.text(digits[i].slice(0, 2), 4, 13 + i * 5.6, { ...small, color: PAPER.dim })
      pen.text(word.slice(0, 18), 13, 13 + i * 5.6, small)
    })
    digits.slice(0, 5).forEach((value, i) => {
      pen.rect(68, 10 + i * 7, 4 + parseInt(value.slice(0, 1), 16), 3.4, i % 2 ? PAPER.faint : PAPER.ink)
    })
  },
  (pen, { dots, words }) => {
    for (const [x, y] of dots) pen.rect(4 + x * 78, 12 + y * 34, 2.2, 1.3, PAPER.ink)
    pen.text((words[1] ?? '').slice(0, 26), 4, 54, small)
  },
]

const createPrint = (random: Random, words: readonly string[], kind: number): Print => ({
  digits: Array.from({ length: 9 }, () =>
    Array.from({ length: 6 }, () => random.index(256).toString(16).padStart(2, '0')).join(' ')),
  dots: Array.from({ length: 46 }, () => [random.next(), random.next()] as const),
  words: words.length ? Array.from({ length: 8 }, (_, i) => words[(kind * 3 + i) % words.length]) : [],
})

export interface WheelContent {
  words: readonly string[]
  /** 整圈都看得到；不是的話左邊那一半在畫面外，不用畫 */
  isWhole: boolean
}

/** 一整圈的字與刻度。字先印在幾張小圖上，每格只要轉個角度貼上去 */
export function createWheel(pen: Pen, random: Random, content: WheelContent, repaint: (ctx: CanvasRenderingContext2D) => Pen) {
  const { ctx } = pen
  const words = content.words.slice(0, 24)
  const pages = Array.from({ length: KINDS }, (_, kind) => {
    const print = createPrint(random, words, kind)
    const layer = createLayer(BLOCK.width, BLOCK.height)
    /** 沒有給字的時候，只用排得出數字與點的版面 */
    const paint = LAYOUTS[words.length ? kind % LAYOUTS.length : 1 + kind % 2 * 2]

    return (ratio: number) => layer(0, ratio, (target) => {
      const brush = repaint(target)

      brush.text(`${String(kind + 1).padStart(2, '0')} / ${print.digits[0].slice(0, 2)}`, 4, 6, { ...small, weight: 800 })
      paint(brush, print)
    })
  })
  const shades = Array.from({ length: Math.ceil(TICKS / SHADE_EVERY) }, () => random.pick([0.05, 0.16, 0.16, 0.42, 0.75]))
  const order = Array.from({ length: BLOCKS }, () => random.index(KINDS))

  const isSeen = (angle: number) => content.isWhole || Math.cos(angle) > -0.2

  const drawBlocks = (turn: number, ratio: number) => {
    order.forEach((kind, i) => {
      const angle = turn + TAU * i / BLOCKS

      if (!isSeen(angle)) return

      ctx.save()
      ctx.rotate(angle)
      ctx.drawImage(pages[kind](Math.min(3, Math.ceil(ratio))), WHEEL.inner + 6, -BLOCK.height / 2, BLOCK.width, BLOCK.height)
      ctx.restore()
    })
  }

  const drawRuler = (turn: number) => {
    const { outer, inner, ruler } = WHEEL

    shades.forEach((alpha, i) => {
      const from = turn + TAU * i * SHADE_EVERY / TICKS

      if (isSeen(from)) pen.ring(0, 0, outer + ruler / 2, `rgba(23,20,15,${alpha})`, ruler, from, from + TAU * SHADE_EVERY / TICKS)
    })

    ctx.beginPath()

    for (let i = 0; i < TICKS; i++) {
      const angle = turn + TAU * i / TICKS

      if (!isSeen(angle)) continue

      const [cos, sin] = [Math.cos(angle), Math.sin(angle)]

      ctx.moveTo(cos * (outer - (i % 10 ? 0 : 5)), sin * (outer - (i % 10 ? 0 : 5)))
      ctx.lineTo(cos * (outer + ruler), sin * (outer + ruler))
      ctx.moveTo(cos * (inner - 4), sin * (inner - 4))
      ctx.lineTo(cos * inner, sin * inner)
    }

    ctx.strokeStyle = PAPER.ink
    ctx.lineWidth = 0.55
    ctx.stroke()
    pen.ring(0, 0, inner, PAPER.ink, 1.4)
    pen.ring(0, 0, outer + ruler, PAPER.ink, 1)
  }

  return (turn: number, ratio: number) => {
    pen.ring(0, 0, (WHEEL.inner + WHEEL.outer) / 2, '#ffffff', WHEEL.outer - WHEEL.inner)
    drawBlocks(turn, clamp(ratio, 1, 3))
    drawRuler(turn)
  }
}
