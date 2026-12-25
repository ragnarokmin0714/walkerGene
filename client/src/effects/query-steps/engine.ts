import { COOL, createDeskPen, turnOf } from '../core/desk'
import { ease } from '../core/math'
import { translucent, type Pen } from '../core/pen'
import { defineSketch } from '../core/sketch'
import { layoutFor, PANEL_WIDTH, type Layout } from './layout'
import type { QueryLine, QueryStepsParams } from './types'

/** 面板裡的內容離左右兩邊多遠 */
const [LEFT, RIGHT] = [11, 249]
/** 兩邊的字離左緣多遠，以及平常的字色 */
const CODE = { x: 20.5, color: '#d5dcde' }
const QUERY = { x: 11, color: '#b9c4c7' }
/** 每一步停幾秒；換行時多快亮起來 */
const HOLD = 1.9
const FADE = 0.09
const COLORS = ['#9aa6aa', COOL.red, COOL.teal, COOL.blue, COOL.gold]
/** 字距只要不是 0，瀏覽器就不會把 => 和 !== 併成一個符號 */
const NO_LIGATURES = '0.01px'
/** 結果那三條長條 */
const BAR = { x: 78, width: 92, height: 6, count: 3 }
const QUIET = { size: 8.2, color: COOL.dim, weight: 400 }

interface LinesStyle {
  style: typeof CODE
  /** 每一步目前有多亮，0 到 1 */
  levels: readonly number[]
  isNumbered: boolean
}

/** 一行一行的字，輪到的那幾行墊上底色 */
function drawLines(pen: Pen, lines: readonly QueryLine[], { at: [x0, y0], pitch }: Layout['code'], options: LinesStyle) {
  const { style, levels, isNumbered } = options
  const { ctx } = pen

  ctx.letterSpacing = NO_LIGATURES
  lines.forEach(({ text, step, isKeyword }, i) => {
    const y = y0 + i * pitch
    const base = y + pitch / 2 + 3.2

    if (levels[step] > 0.01) {
      pen.rect(x0 + 2, y, PANEL_WIDTH - 4, pitch, translucent(COLORS[step % COLORS.length], 0.38 * levels[step]))
    }

    if (isNumbered) pen.text(String(i + 1), x0 + 7, base, { size: 7.4, color: '#56636a', weight: 400 })
    pen.text(text, x0 + style.x, base, {
      size: 8.8, color: isKeyword || levels[step] > 0.5 ? COOL.text : style.color, weight: isKeyword ? 600 : 400,
    })
  })
  ctx.letterSpacing = '0px'
}

export default defineSketch<QueryStepsParams>(({ ctx, env, initial, params }) => {
  const pen = createDeskPen(ctx, env.fonts, COOL.text)
  const levels = initial.steps.map(() => 0)
  let layout = layoutFor(0)
  let time = 0

  const drawMeaning = (title: string, meaning: string, color: string) => {
    const { at: [x0, y], size, hasTitle } = layout.meaning

    if (hasTitle) {
      pen.text(title, x0 + LEFT, y - 33, QUIET)
      pen.line([x0 + LEFT, y - 27], [x0 + RIGHT, y - 27], COOL.line)
    }

    pen.text(meaning, x0 + LEFT, y, { size, color, font: env.fonts.display })
  }

  const drawRows = () => {
    const { at: [x0, top], pitch, hasNote } = layout.rows
    const { rows = [], labels: { name = '', total = '', note = '' } = {} } = params()
    const shown = rows.slice(0, BAR.count)

    pen.text(name, x0 + LEFT, top - 5, QUIET)
    pen.text(total, x0 + RIGHT, top - 5, { ...QUIET, align: 'right' })
    pen.line([x0 + LEFT, top], [x0 + RIGHT, top], COOL.line)

    shown.forEach((row, i) => {
      const y = top + 15 + i * pitch
      const width = BAR.width * row.total / shown[0].total
      const bar = [x0 + BAR.x, y - BAR.height, width, BAR.height] as const
      const shine = (time * 0.45 + i * 0.3) % 1.2 * width - 8

      pen.text(row.name, x0 + LEFT, y)
      pen.rect(bar[0], bar[1], BAR.width, BAR.height, '#182124')
      pen.rect(...bar, '#6393cc')
      pen.clip(bar, () => pen.rect(bar[0] + shine, bar[1], 10, BAR.height, '#cfe0f4'))
      pen.text(row.total.toLocaleString('en-US'), x0 + RIGHT, y, { align: 'right' })
    })
    if (hasNote) pen.text(note, x0 + LEFT, top + 68, { ...QUIET, size: 8.6 })
  }

  return {
    design: (cssWidth) => {
      layout = layoutFor(cssWidth)

      return layout.design
    },
    frame: ({ still }, dt) => {
      const { code, query, steps, labels = {}, speed = 1 } = params()

      time += dt * speed

      const current = turnOf(time, HOLD, steps.length)

      levels.forEach((level, i) => {
        const target = Number(i === current)

        levels[i] = still ? target : ease(level, target, dt, FADE)
      })

      for (const [x, y, width, height] of layout.panels) {
        pen.box([x + 0.5, y + 0.5, width - 1, height - 1], { stroke: COOL.line, fill: '#0c1214' })
      }

      drawLines(pen, code, layout.code, { style: CODE, levels, isNumbered: true })
      drawLines(pen, query, layout.query, { style: QUERY, levels, isNumbered: false })
      drawMeaning(labels.meaning ?? '', steps[current], current ? COLORS[current % COLORS.length] : COOL.text)
      drawRows()
    },
  }
})
