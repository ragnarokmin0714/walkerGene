import { UnsupportedError } from '../core/context'
import { clamp, ease } from '../core/math'
import { createPen } from '../core/pen'
import { defineSketch } from '../core/sketch'
import { createBitmaps } from './bitmaps'
import { Board, INK } from './board'
import { modelCamera, planCamera, project as toScreen, type Frame } from './camera'
import { drawAxes, drawCross, drawTag } from './cursor'
import { listenDrag } from './drag'
import { modelPen, PEN_DOWN, sceneAt } from './flight'
import { createScene } from './scene'
import { drawPlan, planPen, SHEET_SWEEP } from './script'
import { SHEET, SHEETS } from './sheets'
import type { HouseBuildParams } from './types'
import type { StageView } from '../core/stage'

/** 設計稿的大小；容器太窄時改用窄版，字和線才不會太小 */
const DESIGN = { width: 1280, height: 645, narrow: 640 }
const NARROW_BELOW = 700
/** 從第幾秒開始蓋房子，以及全部結束的時間 */
const BUILD_AT = 16
const END = 30
const SPANS = { plan: [0, BUILD_AT], model: [BUILD_AT, END] } as const
/** 停用動態時停在哪一刻：六張圖紙都畫好了、房子蓋好而且燈都亮了 */
const STILL = { plan: 15.96, model: 29 } as const
/** 每次重播的淡入與淡出 */
const FADE_IN = 0.25
const FADE_OUT = 0.3
/** 拖一個像素轉幾度 */
const TURN = { yaw: -0.3, pitch: 0.2 }

/** 只播圖紙就不需要立體場景；整段播放時沒有 WebGL2 就只播圖紙那一半 */
function tryScene(part: HouseBuildParams['part'], bitmaps: ReadonlyMap<string, HTMLCanvasElement>) {
  if (part === 'plan') return null

  try {
    return createScene(bitmaps)
  } catch (error) {
    if (part || !(error instanceof UnsupportedError)) throw error

    return null
  }
}

const frameOf = ({ width, height }: StageView): Frame => ({
  width,
  height,
  zoom: Math.min(width / DESIGN.width * (width < DESIGN.width ? 1.12 : 1), height / DESIGN.height),
})

/** 先畫圖紙，再照著圖把房子蓋起來 */
export default defineSketch<HouseBuildParams>(({ ctx, env, initial, params, redraw }) => {
  const { part, project = '' } = initial
  const font = env.fonts.sans
  const pen = createPen(ctx, { font: env.fonts.mono, size: 12, color: '#fff', glow: [[0.18, 'b3'], [0.45, '38']] })
  const isSmall = ctx.canvas.clientWidth < NARROW_BELOW
  const { bitmaps, work } = createBitmaps({ font, project, isSmall }, part !== 'plan')
  const scene = tryScene(part, bitmaps)
  const [start, end] = part ? SPANS[part] : [0, scene ? END : BUILD_AT]
  const turn = { yaw: 0, pitch: 0, isHeld: false }
  let time: number = start
  const stopDrag = listenDrag(ctx.canvas, {
    canStart: () => time >= BUILD_AT,
    hold: (isHeld) => {
      turn.isHeld = isHeld
    },
    move: (dx, dy) => {
      turn.yaw += dx * TURN.yaw
      turn.pitch += dy * TURN.pitch
      redraw()
    },
  })

  /** 六張圖紙從左到右露出來，右邊還沒掃到的地方留著原本的圖 */
  const revealSheets = (board: Board, edge: number, { now, width, height }: { now: number } & Frame) => {
    const within = (left: number, draw: () => void) => pen.clip([left, 0, width, height], draw)

    pen.clip([0, 0, Math.max(0, edge), height], () => {
      ctx.imageSmoothingQuality = 'high'

      for (const { number, at: [x, y] } of SHEETS) {
        const bitmap = bitmaps.get(number)

        if (!bitmap) continue

        ctx.drawImage(
          bitmap, board.px(x), board.py(y + SHEET.height), SHEET.width * board.scale, SHEET.height * board.scale,
        )
      }
    })
    if (now < SHEET_SWEEP[0] + 0.5) within(Math.max(0, edge), () => drawPlan(board, SHEET_SWEEP[0] - 0.01, project))
  }

  const drawDrafting = (now: number, view: Frame, isPreparing: boolean) => {
    const { x, y, scale } = planCamera(now)
    const size = scale * view.zoom
    const board = new Board({
      ctx, font, scale: size, x: view.width / 2 - x * size, y: view.height / 2 + y * size, weight: 1,
    })
    const { at, note } = planPen(now)
    const spot = [board.px(at[0]), board.py(at[1])] as const

    if (now < SHEET_SWEEP[0] || isPreparing) drawPlan(board, now, project)
    else revealSheets(board, spot[0], { now, ...view })

    drawCross(pen, spot)
    drawTag(pen, spot, params().cursor ?? '', note)
    drawAxes(pen, view.height, font)
  }

  const drawBuilding = (now: number, view: Frame, ratio: number) => {
    if (!scene) return

    const { width, height } = view
    const lens = modelCamera(now, view, turn)

    ctx.drawImage(scene.paint({ width, height, ratio }, { lens, scene: sceneAt(now) }), 0, 0, width, height)

    if (now < PEN_DOWN) {
      const { at, note } = modelPen(now)
      const spot = toScreen(lens, at, view)

      if (spot) {
        drawCross(pen, spot, lens)
        drawTag(pen, spot, params().cursor ?? '', note)
      }
    }

    drawAxes(pen, height, font, lens)
  }

  return {
    settle: 0,
    designWidth: (cssWidth, cssHeight) => {
      if (cssWidth < NARROW_BELOW) return DESIGN.narrow

      return cssHeight ? Math.max(DESIGN.width, DESIGN.height * cssWidth / cssHeight) : DESIGN.width
    },
    dispose: () => {
      stopDrag()
      scene?.dispose()
    },
    frame: (view, dt) => {
      const isPreparing = work(view.still)
      const frame = frameOf(view)

      pen.rect(0, 0, view.width, view.height, INK.paper)
      // 蓋房子一開始就要用到全部的圖紙，先等它們畫好
      if (part === 'model' && isPreparing) return

      time += dt * (params().speed ?? 1)
      if (time >= end) time = start

      if (!turn.isHeld) {
        turn.yaw = ease(turn.yaw, 0, dt, 0.9)
        turn.pitch = ease(turn.pitch, 0, dt, 0.9)
      }

      const now = view.still ? STILL[part ?? (scene ? 'model' : 'plan')] : time

      if (now < BUILD_AT) drawDrafting(now, frame, isPreparing)
      else drawBuilding(now, frame, view.ratio)

      if (view.still) return

      ctx.globalAlpha = clamp(Math.max(1 - (time - start) / FADE_IN, (time - end + FADE_OUT) / FADE_OUT))
      pen.rect(0, 0, view.width, view.height, INK.paper)
      ctx.globalAlpha = 1
    },
  }
})
