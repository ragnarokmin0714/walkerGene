import { createDeskPen, signedPercent, WARM } from '../core/desk'
import { createBitmap } from '../core/layer'
import { clamp, mix, smooth } from '../core/math'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { createWall, DAYS, SLOTS, type Wall } from './model'
import type { MinuteWallParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [388, 340] as const
const WALL = { left: 34, top: 26, width: 354, height: 214 }
const PRICE = { top: 262, bottom: 332 }
/** 掃過去幾秒，掃完停幾秒 */
const [SWEEP, REST] = [7, 4]
/** 由暗到亮的五個顏色 */
const RAMP = [[12, 7, 4], [74, 30, 8], [178, 82, 14], [255, 168, 50], [255, 246, 214]] as const

/** 0 到 1 換成顏色，寫進 pixels */
function shade(value: number, pixels: Uint8ClampedArray, at: number) {
  const spot = clamp(value) * (RAMP.length - 1)
  const i = Math.min(RAMP.length - 2, Math.floor(spot))

  for (let channel = 0; channel < 3; channel++) pixels[at + channel] = mix(RAMP[i][channel], RAMP[i + 1][channel], spot - i)
  pixels[at + 3] = 255
}

export default defineSketch<MinuteWallParams>(({ ctx, env, initial, params }) => {
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const random = createRandom(initial.seed ?? 9)
  const bitmap = createBitmap(DAYS, SLOTS)
  let wall: Wall
  let picture: HTMLCanvasElement
  let time = 0

  const renew = () => {
    wall = createWall(random, initial.jumps ?? 0.05)
    picture = bitmap((i, pixels, at) => {
      const [day, slot] = [i % DAYS, Math.floor(i / DAYS)]

      shade(Math.log1p(wall.heat[day * SLOTS + slot]) / 1.75 - 0.12, pixels, at)
    })
  }
  const xOf = (day: number) => WALL.left + day / DAYS * WALL.width

  /** 掃過的部分才看得到；掃描線自己是一條亮光 */
  const drawWall = (shown: number, isSweeping: boolean) => {
    const width = WALL.width * shown

    ctx.imageSmoothingEnabled = false
    if (width >= 1) ctx.drawImage(picture, 0, 0, DAYS * shown, SLOTS, WALL.left, WALL.top, width, WALL.height)
    pen.box([WALL.left, WALL.top, WALL.width, WALL.height], { stroke: WARM.faint, radius: 0 })
    if (!isSweeping) return

    const light = ctx.createLinearGradient(WALL.left + width - 26, 0, WALL.left + width, 0)

    light.addColorStop(0, 'rgba(255,220,150,0)')
    light.addColorStop(1, 'rgba(255,240,210,.75)')
    pen.rect(WALL.left + width - 26, WALL.top, 26, WALL.height, light)
    pen.rect(WALL.left + width - 1, WALL.top, 2, WALL.height, '#fff')
  }

  const drawPrice = (shown: number) => {
    const [low, high] = [Math.min(...wall.price), Math.max(...wall.price)]
    const count = Math.max(2, Math.ceil(shown * DAYS))
    const line = wall.price.slice(0, count).map((price, day): Point =>
      [xOf(day + 0.5), mix(PRICE.bottom, PRICE.top, (price - low) / (high - low))])
    const [x, y] = line[line.length - 1]

    pen.poly(line, WARM.amber, 1.4)
    pen.glow(x, y, 9, WARM.amber)
  }

  /** 掃完之後，框出最亂的那一天 */
  const drawWorst = (template: string, k: number) => {
    const x = xOf(wall.worst)
    const text = fill(template, { day: wall.worst + 1, move: signedPercent(wall.moves[wall.worst]) })

    ctx.globalAlpha = smooth(k)
    pen.box([x - 1.5, WALL.top - 3, WALL.width / DAYS + 3, WALL.height + 6], { stroke: '#fff', radius: 0, lineWidth: 1.4 })
    pen.line([x + 1, WALL.top + WALL.height + 3], [x + 1, PRICE.bottom], 'rgba(255,255,255,.4)', 1, [3, 3])

    ctx.font = `700 11px ${env.fonts.mono}`

    const width = ctx.measureText(text).width + 14
    // 右邊放不下就放左邊
    const left = x + 10 + width > DESIGN[0] ? x - width - 6 : x + 10

    pen.box([left, WALL.top + 10, width, 21], { fill: WARM.red, radius: 4 })
    pen.text(text, left + 7, WALL.top + 24.5, { size: 11, weight: 700, color: '#1a0508' })
    ctx.globalAlpha = 1
  }

  renew()

  return {
    design: DESIGN,
    settle: SWEEP + 1.5,
    frame: (_, dt) => {
      const { speed = 1, labels: { title = '', scale = '', worst = '', price = '' } = {} } = params()

      time += dt * speed
      if (time > SWEEP + REST) {
        time = 0
        renew()
      }

      const shown = clamp(time / SWEEP)

      pen.text(fill(title, { count: (DAYS * SLOTS).toLocaleString('en-US') }), WALL.left, 13, { size: 10.5 })
      pen.text(scale, DESIGN[0], 13, { color: WARM.orange, align: 'right' })
      for (const hour of [0, 6, 12, 18]) {
        const y = WALL.top + hour / 24 * WALL.height

        pen.text(`${String(hour).padStart(2, '0')}:00`, WALL.left - 5, y + 8, { size: 8.4, color: WARM.dim, align: 'right', weight: 500 })
      }
      drawWall(shown, shown < 1)
      pen.text(price, 0, PRICE.top + 6, { size: 8.4, color: WARM.dim })
      drawPrice(shown)
      if (time > SWEEP) drawWorst(worst, clamp((time - SWEEP) / 0.5))
    },
  }
})
