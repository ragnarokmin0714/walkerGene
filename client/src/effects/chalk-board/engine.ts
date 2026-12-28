import { get2d } from '../core/context'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createDust } from './dust'
import type { ChalkBoardParams, ChalkTool } from './types'
import type { Point } from '../core/types'

const COLORS: Readonly<Record<Exclude<ChalkTool, 'eraser'>, string>> = {
  white: '#f6f4e8', yellow: '#ffe45c', pink: '#ffa9bd',
}
/** 粉筆和板擦的寬度 */
const [CHALK, ERASER] = [7, 54]

export default defineSketch<ChalkBoardParams>(({ ctx, initial, params, redraw }) => {
  const random = createRandom(initial.seed ?? 31)
  const listeners = new AbortController()
  const { signal } = listeners
  const { canvas } = ctx
  const board = document.createElement('canvas')
  const ink = get2d(board)
  const dust = createDust(ctx, random)
  let last: Point | null = null
  let ratio = 1

  /** 粉筆線是一堆小顆粒，中間密、旁邊疏 */
  const grind = ([x, y]: Point, color: string) => {
    ink.globalCompositeOperation = 'source-over'
    ink.fillStyle = color
    for (let i = 0; i < 9; i++) {
      ink.globalAlpha = random.range(0.25, 0.9)
      ink.fillRect(x + random.gauss() * CHALK * 0.27, y + random.gauss() * CHALK * 0.27, 1.5, 1.5)
    }
    ink.globalAlpha = 1
    dust.drop([x, y], color)
  }

  /** 擦不乾淨：留一點點白，邊緣最淡 */
  const rub = ([x, y]: Point) => {
    const pad = ink.createRadialGradient(x, y, 0, x, y, ERASER / 2)

    pad.addColorStop(0, 'rgba(0, 0, 0, 0.34)')
    pad.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ink.globalCompositeOperation = 'destination-out'
    ink.fillStyle = pad
    ink.fillRect(x - ERASER / 2, y - ERASER / 2, ERASER, ERASER)
  }

  const drag = (to: Point) => {
    const { tool } = params()
    const from = last ?? to
    const length = Math.hypot(to[0] - from[0], to[1] - from[1])
    const gap = tool === 'eraser' ? 8 : 1.6

    if (!tool) return

    for (let walked = 0; walked <= length; walked += gap) {
      const k = length ? walked / length : 0
      const at: Point = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k]

      if (tool === 'eraser') rub(at)
      else grind(at, COLORS[tool])
    }
    last = to
    redraw()
  }

  /** 換了大小就把畫過的東西搬到新的一塊上 */
  const fit = (width: number, height: number) => {
    if (board.width === width && board.height === height) return

    const old = document.createElement('canvas')
    const isEmpty = !board.width || !board.height

    if (!isEmpty) {
      old.width = board.width
      old.height = board.height
      get2d(old).drawImage(board, 0, 0)
    }
    board.width = width
    board.height = height
    if (!isEmpty) ink.drawImage(old, 0, 0, width, height)
    ink.setTransform(ratio, 0, 0, ratio, 0, 0)
  }

  board.width = 0
  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !params().tool) return

    canvas.setPointerCapture(event.pointerId)
    last = null
    drag([event.offsetX, event.offsetY])
  }, { signal })
  canvas.addEventListener('pointermove', (event) => {
    if (!last) return

    // 動作快的時候瀏覽器會把中間的點併在一起，全部拿出來線才圓
    const moves = event.getCoalescedEvents?.() ?? []

    for (const { offsetX, offsetY } of moves.length ? moves : [event]) drag([offsetX, offsetY])
  }, { signal })
  for (const name of ['pointerup', 'pointercancel'] as const) {
    canvas.addEventListener(name, () => {
      last = null
    }, { signal })
  }

  return {
    settle: 0,
    dispose: () => listeners.abort(),
    update: ({ wipes }, previous) => {
      if (wipes === previous.wipes) return

      ink.globalCompositeOperation = 'destination-out'
      ink.fillStyle = 'rgba(0, 0, 0, 0.93)'
      ink.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight)
    },
    frame: (view, dt) => {
      ratio = view.ratio
      fit(canvas.width, canvas.height)
      ctx.drawImage(board, 0, 0, view.width, view.height)
      if (!view.still) dust.fall(dt)
    },
  }
})
