import { get2d } from '../core/context'
import { Board, INK } from './board'
import { drawElevation } from './elevation'
import { LIFTED, ROOF_PART, SECOND_PART } from './flight'
import { drawRoofPlan, drawSecondFloor, drawSheet, SHEET, SHEETS } from './sheets'
import type { Side } from './data'

interface Options {
  font: string
  project: string
  /** 畫布小的時候用低一點的解析度，省記憶體 */
  isSmall: boolean
}

interface Picture {
  /** 左、下、寬、高（英尺） */
  area: readonly [number, number, number, number]
  /** 一英尺幾個像素 */
  scale: number
  /** 沒畫到的地方保持透明 */
  isClear: boolean
  draw: (board: Board) => void
}

/** 先畫的排前面：第一張平面圖和正面立面最早入鏡 */
const ORDER = [0, 3, 1, 4, 2, 5]
const SIDES: readonly Side[] = ['S', 'E', 'N', 'W']

/**
 * 圖紙先畫成點陣圖，之後才能整張縮放、貼進立體場景。
 * 一次全部畫完會卡住畫面，所以每次呼叫只畫一張；回傳還有沒有剩。
 */
export function createBitmaps({ font, project, isSmall }: Options, hasModel: boolean) {
  const bitmaps = new Map<string, HTMLCanvasElement>()
  const paint = (key: string, { area: [left, low, width, height], scale, isClear, draw }: Picture) => () => {
    const canvas = document.createElement('canvas')

    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)

    const ctx = get2d(canvas)

    if (!isClear) {
      ctx.fillStyle = INK.paper
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }

    draw(new Board({
      ctx, font, scale, isClear,
      x: -left * scale,
      y: (low + height) * scale,
      weight: (isClear ? 1.7 : 2.1) * (isSmall ? 0.7 : 1),
    }))
    bitmaps.set(key, canvas)
  }
  const jobs = ORDER.map((i) => paint(SHEETS[i].number, {
    area: [...SHEETS[i].at, SHEET.width, SHEET.height],
    scale: (i === 0 || i === 3 ? 12.4 : 9) * (isSmall ? 0.6 : 1),
    isClear: false,
    draw: (board) => drawSheet(board, i, project),
  }))

  if (hasModel) {
    jobs.push(
      ...SIDES.map((side) => {
        const [left, right, low, high] = LIFTED[side]

        return paint(side, {
          area: [left, low, right - left, high - low],
          scale: isSmall ? 9 : 14,
          isClear: true,
          draw: (board) => drawElevation(board, side),
        })
      }),
      paint('second', {
        area: SECOND_PART, scale: isSmall ? 11 : 18, isClear: true, draw: (board) => drawSecondFloor(board, true),
      }),
      paint('roof', { area: ROOF_PART, scale: isSmall ? 7 : 11, isClear: true, draw: drawRoofPlan }),
    )
  }

  return {
    bitmaps,
    /** 畫一張；all 是一次畫完剩下的 */
    work: (all = false): boolean => {
      do jobs.shift()?.()
      while (all && jobs.length)

      return jobs.length > 0
    },
  }
}
