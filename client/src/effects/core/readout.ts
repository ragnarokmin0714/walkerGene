import { createPen, type Pen } from './pen'
import type { EffectFonts } from './types'

/** 統計模型那一組特效共用的色票 */
export const TONE = {
  text: '#d5d9e8',
  dim: '#7a8098',
  red: '#ff2e4f',
  green: '#3fdc86',
  yellow: '#f7c934',
  cyan: '#5cc8ee',
  teal: '#2bd4b0',
  blue: '#5b8cff',
} as const

/** 這一組的設計稿都是這個大小 */
export const READOUT = [336, 236] as const

type Area = readonly [x: number, y: number, width: number, height: number]

interface NoteStyle {
  color?: string
  align?: CanvasTextAlign
  size?: number
}

/** 除了一般的畫筆，再加上帶底色的說明文字與淡淡的格線 */
export interface ReadoutPen extends Pen {
  /** 沒有文字就不畫，標籤可以全部省略 */
  note: (text: string | undefined, x: number, y: number, style?: NoteStyle) => void
  grid: (area: Area, columns: number, rows: number) => void
}

const NOTE_BACK = 'rgba(4,5,11,.72)'
const NOTE_PAD = 2
const GRID = 'rgba(110,120,170,.09)'
/** 文字靠左、置中、靠右時，左緣在 x 左邊幾個字寬的地方 */
const SHIFT: Partial<Record<CanvasTextAlign, number>> = { center: 0.5, right: 1 }

export function createReadoutPen(ctx: CanvasRenderingContext2D, fonts: EffectFonts): ReadoutPen {
  const pen = createPen(ctx, {
    font: fonts.mono, size: 9, color: TONE.text, glow: [[0.18, 'b3'], [0.45, '38']],
  })

  return {
    ...pen,
    note: (text, x, y, { color = TONE.text, align = 'left', size = 9 } = {}) => {
      if (!text) return

      ctx.font = `600 ${size}px ${fonts.mono}`

      const { width } = ctx.measureText(text)
      const left = x - width * (SHIFT[align] ?? 0) - NOTE_PAD

      pen.rect(left, y - size + 0.5, width + NOTE_PAD * 2, size + 3, NOTE_BACK)
      pen.text(text, x, y, { size, color, align, weight: 600 })
    },
    grid: ([x, y, width, height], columns, rows) => {
      ctx.beginPath()

      for (let i = 1; i < columns; i++) {
        ctx.moveTo(x + width * i / columns, y)
        ctx.lineTo(x + width * i / columns, y + height)
      }

      for (let i = 1; i < rows; i++) {
        ctx.moveTo(x, y + height * i / rows)
        ctx.lineTo(x + width, y + height * i / rows)
      }

      ctx.strokeStyle = GRID
      ctx.lineWidth = 1
      ctx.stroke()
    },
  }
}
