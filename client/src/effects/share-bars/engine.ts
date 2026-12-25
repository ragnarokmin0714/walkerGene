import { createDeskPen, turnOf, WARM } from '../core/desk'
import { defineSketch } from '../core/sketch'
import type { ShareBar, ShareBarsParams } from './types'

const WIDTH = 260
const HEIGHT = 210
/** 下面多一行說明時要加高多少，以及那行字的位置 */
const NOTE = { height: 22, y: 224 }
const LEFT = 11
/** 所有長條加上間隔的總寬，以及間隔 */
const SPAN = 238.2
const GAP = 7.7
/** 長條底部的位置與最高的高度 */
const FLOOR = 191
const TALLEST = 142
/** 每隔幾秒換下一根 */
const HOP = 0.9
const PLAIN = { whole: '#184428', part: '#2fb467', text: WARM.dim, weight: 400 }
const CHOSEN = { whole: '#1f6b40', part: WARM.green, text: WARM.text, weight: 600 }

export default defineSketch<ShareBarsParams>(({ ctx, env, initial, params }) => {
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const hasNotes = initial.bars.some(({ note }) => note)
  let time = 0

  return {
    design: [WIDTH, hasNotes ? HEIGHT + NOTE.height : HEIGHT],
    frame: (_, dt) => {
      const { bars, title = '', speed = 1 } = params()
      const tallest = Math.max(...bars.map(({ value }) => value))
      const pitch = SPAN / bars.length
      const width = pitch - GAP

      time += dt * speed

      const current = turnOf(time, HOP, bars.length)

      const drawBar = ({ name, value, share }: ShareBar, i: number) => {
        const { whole, part, text, weight } = i === current ? CHOSEN : PLAIN
        const x = LEFT + i * pitch
        const height = value / tallest * TALLEST
        const light = FLOOR - height * ((time * 0.35 + i * 0.17) % 1)

        pen.rect(x, FLOOR - height, width, height, whole)
        pen.rect(x, FLOOR - height * share, width, height * share, part)
        pen.line([x, light], [x + width, light], 'rgba(255,255,255,.35)')
        pen.text(String(value), x + width / 2, FLOOR - height - 6, { size: 10, color: text, align: 'center', weight })
        pen.text(name, x + width / 2, 205, { size: 8.4, color: text, align: 'center', weight })
      }

      pen.text(title, LEFT, 21, { size: 8.7, color: WARM.dim, weight: 400 })
      bars.forEach(drawBar)
      if (hasNotes) pen.text(bars[current].note ?? '', LEFT, NOTE.y, { color: WARM.green })
    },
  }
})
