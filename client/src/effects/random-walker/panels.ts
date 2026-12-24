import { clamp, mix, normalCdf } from '../core/math'
import { INK } from '../core/terminal'
import { SIGMA, spreadOf, STEPS, type Walk } from './walk'
import type { Panel, RandomWalkerParams } from './types'
import type { Pen } from '../core/pen'
import type { Point } from '../core/types'

type Text = RandomWalkerParams['text']

interface Scene {
  pen: Pen
  walk: Walk
  time: number
  text: Text
}

const BAND_STEPS = 40
const CURVE_STEPS = 60
/** 機率圖橫軸的範圍 */
const REACH = 110
/** 走到一半以前的幾條曲線，當作背景 */
const PAST_CURVES = [300, 200, 130, 80, 45, 22]
const LAST_STRETCH = 60

/** 終點旁邊的鐘形：上半是停在線上方的機會，下半是線下方 */
function drawBell({ pen }: Scene, x: number, [y0, middle, y1]: readonly [number, number, number], bell: { center: number, width: number }) {
  const { ctx } = pen

  ctx.save()
  ctx.beginPath()
  ctx.rect(x + 2, y0, 50, y1 - y0)
  ctx.clip()

  for (const [from, to, color] of [[y0, middle, '#4fe08f'], [middle, y1, '#e8303f']] as const) {
    ctx.beginPath()
    ctx.moveTo(x + 3, from)
    for (let y = from; y <= to; y += 2) {
      ctx.lineTo(x + 3 + 32 * Math.exp(-(((y - bell.center) / bell.width) ** 2) / 2), y)
    }

    ctx.lineTo(x + 3, to)
    ctx.fillStyle = color
    ctx.fill()
  }

  ctx.restore()
  pen.line([x + 2, y0], [x + 2, y1], '#8c95a6', 1.2)
}

/** 左圖：走過的路與還到得了的範圍。回傳鐘形的頂點，光束從那裡出發 */
export function drawPath(scene: Scene, { x, y, width, height }: Panel): Point {
  const { pen, walk, time, text } = scene
  const { ctx } = pen
  const [x0, x1, y0, y1] = [x + 14, x + width - 52, y + 38, y + height - 28]
  const middle = (y0 + y1) / 2
  const scale = 2.2 * SIGMA * Math.sqrt(STEPS)
  const toX = (left: number) => mix(x1, x0, left / STEPS)
  const toY = (position: number) => clamp(middle - position / scale * (y1 - y0) / 2, y0, y1)
  const ahead = walk.position + walk.lead

  ctx.fillStyle = 'rgba(38,46,60,.5)'
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0)

  for (const [sigmas, color] of [[2, 'rgba(38,84,110,.55)'], [1, 'rgba(62,122,150,.42)']] as const) {
    const edge = (side: number) => (i: number) => {
      const left = STEPS * (1 - i / BAND_STEPS)

      ctx.lineTo(toX(left), toY(side * sigmas * SIGMA * Math.sqrt(left)))
    }
    const steps = Array.from({ length: BAND_STEPS + 1 }, (_, i) => i)

    ctx.beginPath()
    steps.forEach(edge(1))
    steps.reverse().forEach(edge(-1))
    ctx.fillStyle = color
    ctx.fill()
  }

  ctx.fillStyle = 'rgba(140,92,40,.24)'
  ctx.fillRect(toX(LAST_STRETCH), y0, x1 - toX(LAST_STRETCH), y1 - y0)
  pen.line([x0, middle], [x1, middle], '#dfe6f0', 1.3, [6, 5])
  if (walk.path.length > 1) {
    pen.poly(walk.path.map(([left, position]): Point => [toX(left), toY(position)]), '#fff', 2)
  }

  for (const { left, position, upward } of walk.crossings) {
    pen.ring(toX(left), toY(position), 4.5, upward ? INK.green : INK.red, 2)
  }

  if (text) {
    pen.text(text.line, x0 + 4, middle - 6, { size: 10.5, color: INK.text, weight: 800 })
    pen.text(text.band, x1 - 6, y0 + 14, { color: INK.text, align: 'right', weight: 800 })
  }

  const here: Point = [toX(Math.max(0, walk.left)), toY(walk.position)]
  const aheadY = toY(ahead)

  pen.line(here, [here[0], aheadY], '#fff', 2)
  pen.line([here[0] - 6, aheadY], [here[0] + 6, aheadY], '#fff', 2)
  if (text) {
    pen.text(text.lead, clamp(here[0] - 8, x0 + 34, x1), aheadY + (ahead < 0 ? 16 : -8), {
      color: INK.text, align: 'right', weight: 800,
    })
  }

  pen.glow(here[0], here[1], 15 + 3 * Math.sin(time * 8), INK.yellow, 0.95)
  pen.disc(here[0], here[1], 3, '#fffbe0')
  drawBell(scene, x1, [y0, middle, y1], {
    center: aheadY,
    width: Math.max(11, spreadOf(walk.left) / scale * (y1 - y0) / 2),
  })

  const percent = Math.round(walk.chance * 100)

  pen.text(`${percent}%`, x + width - 8, y0 + 12, { color: INK.green, align: 'right', weight: 800 })
  pen.text(`${Math.round(100 - walk.chance * 100)}%`, x + width - 8, y1 - 4, {
    color: INK.red, align: 'right', weight: 800,
  })
  text?.times.forEach((label, i) => {
    pen.text(label, [x0, toX(STEPS / 2), x1][i], y + height - 10, {
      align: (['left', 'center', 'right'] as const)[i],
    })
  })

  return [x1 + 34, clamp(aheadY, y0 + 6, y1 - 6)]
}

/** 右圖：同樣的位置，剩下的步數越少，機率曲線越陡。回傳目前的點 */
export function drawChance({ pen, walk, time, text }: Scene, { x, y, width, height }: Panel): Point {
  const [x0, x1, y0, y1] = [x + 24, x + width - 16, y + 50, y + height - 52]
  const toX = (position: number) => mix(x0, x1, (clamp(position, -REACH, REACH) + REACH) / (2 * REACH))
  const toY = (chance: number) => mix(y1, y0, chance)
  const spread = spreadOf(walk.left)
  const curve = (left: number) => Array.from({ length: CURVE_STEPS + 1 }, (_, i): Point => {
    const position = -REACH + i / CURVE_STEPS * 2 * REACH

    return [mix(x0, x1, i / CURVE_STEPS), toY(normalCdf(position / (SIGMA * Math.sqrt(left))))]
  })

  pen.line([x0, y0], [x0, y1], INK.line, 1.2)
  pen.line([x0, y1], [x1, y1], INK.faint, 1.2)
  pen.line([x0, toY(0.5)], [x1, toY(0.5)], '#a7b0c0', 1.2, [2, 4])
  pen.line([toX(0), y0], [toX(0), y1], 'rgba(140,149,166,.22)')
  for (const left of PAST_CURVES) pen.poly(curve(left), 'rgba(98,130,220,.28)', 1.1)
  pen.poly(curve(Math.max(walk.left, 0.6)), '#d8f0fb', 2.6)

  walk.trail.forEach((position, i) => {
    const age = i / 46

    pen.disc(
      toX(position) + Math.sin(i * 9) * 1.6,
      toY(normalCdf(position / spread)),
      1.6 + age * 1.6,
      `rgba(247,232,74,${0.15 + age * 0.8})`,
    )
  })

  const here: Point = [toX(walk.position + walk.lead), toY(walk.chance)]

  pen.line(here, [here[0], y1], '#e8ecc8', 1.2, [3, 4])
  pen.line(here, [x + width, here[1]], '#e8ecc8', 1.2, [3, 4])
  pen.glow(here[0], here[1], 17 + 3 * Math.sin(time * 8), INK.yellow, 0.95)
  pen.disc(here[0], here[1], 3, '#fffbe0')
  pen.text([text?.chance, `${(walk.chance * 100).toFixed(1)}%`].filter(Boolean).join(' '), x0 + 6, y0 + 16, {
    size: 12, color: walk.chance >= 0.5 ? INK.green : INK.red, weight: 800,
  })
  if (text) pen.text(text.spread(spread), x1, y1 - 8, { color: INK.text, align: 'right', weight: 800 })
  for (const [label, chance] of [['100%', 1], ['50%', 0.5], ['0%', 0]] as const) {
    pen.text(label, x0 + 2, toY(chance) - 4, { size: 10, color: INK.faint })
  }

  text?.range.forEach((label, i) => {
    pen.text(label, [x0 - 8, toX(0), x1 + 6][i], y1 + 16, {
      align: (['left', 'center', 'right'] as const)[i],
    })
  })

  return here
}
