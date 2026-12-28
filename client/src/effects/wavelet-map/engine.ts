import { createDeskPen, WARM } from '../core/desk'
import { createBitmap } from '../core/layer'
import { clamp, mix } from '../core/math'
import { translucent, type Pen } from '../core/pen'
import { createRandom } from '../core/random'
import { READOUT } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { createWavelets, DAYS, SCALES, type Wavelets } from './model'
import type { WaveletMapParams } from './types'
import type { Point } from '../core/types'

const WIDTH = READOUT[0]
const CHART = { top: 16, height: 94 }
const MAP = { top: 128, height: 88 }
/** 掃完一輪幾秒，掃完停幾秒 */
const SWEEP = 9
const HOLD = 2
/** 由弱到強的顏色：黑、暗橘、亮橘、近白 */
const HEAT = [[8, 5, 4], [122, 40, 10], [255, 140, 46], [255, 236, 210]] as const

/** 0 到 1 換成火的顏色，寫進小圖的一個像素 */
function heat(value: number, pixels: Uint8ClampedArray, at: number) {
  const place = clamp(value) ** 1.5 * (HEAT.length - 1)
  const from = Math.min(HEAT.length - 2, Math.floor(place))

  for (let i = 0; i < 3; i++) pixels[at + i] = mix(HEAT[from][i], HEAT[from + 1][i], place - from)
  pixels[at + 3] = 255
}

/** 把一整段價格放進圖裡，留一點邊 */
function placeOf({ price }: Wavelets) {
  const [low, high] = [Math.min(...price), Math.max(...price)]

  return (values: readonly number[]): Point[] => values.map((value, day): Point => [
    day / (DAYS - 1) * WIDTH,
    CHART.top + CHART.height * (0.94 - 0.86 * (value - low) / (high - low || 1)),
  ])
}

function drawPrice(pen: Pen, raw: readonly Point[], cleaned: readonly Point[], day: number) {
  const bottom = CHART.top + CHART.height
  const done = cleaned.slice(0, day + 1)
  const [x, y] = cleaned[day]

  pen.area([...raw, [WIDTH, bottom], [0, bottom]], translucent(WARM.amber, 0.1))
  pen.poly(raw, translucent(WARM.dim, 0.75), 1)
  pen.poly(done, translucent(WARM.amber, 0.25), 6)
  pen.poly(done, WARM.amber, 2)
  pen.glow(x, y, 17, WARM.amber, 0.9)
  pen.disc(x, y, 2.8, '#ffffff')
}

export default defineSketch<WaveletMapParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 6)
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const paint = createBitmap(DAYS, SCALES)
  const prepare = () => {
    const model = createWavelets(random, clamp(initial.noise ?? 0.45, 0.1, 1))
    const place = placeOf(model)

    return {
      raw: place(model.price),
      cleaned: place(model.cleaned),
      removed: model.removed,
      picture: paint((i, pixels, at) => heat(model.map[i], pixels, at)),
    }
  }
  let scene = prepare()
  let time = 0

  const drawMap = (x: number) => {
    ctx.imageSmoothingEnabled = false
    ctx.globalAlpha = 0.45
    ctx.drawImage(scene.picture, 0, MAP.top, WIDTH, MAP.height)
    ctx.globalAlpha = 1
    ctx.drawImage(scene.picture, 0, 0, x / WIDTH * DAYS, SCALES, 0, MAP.top, x, MAP.height)
    ctx.imageSmoothingEnabled = true
    pen.rect(x - 14, MAP.top, 14, MAP.height, 'rgba(255,255,255,.2)')
    pen.rect(x - 1, CHART.top, 1, MAP.top + MAP.height - CHART.top, 'rgba(255,255,255,.35)')
  }

  return {
    design: READOUT,
    settle: 6,
    frame: (_, dt) => {
      const { speed = 1, labels = {} } = params()

      time += dt * speed

      if (time > SWEEP + HOLD) {
        time = 0
        scene = prepare()
      }

      const share = clamp(time / SWEEP)
      const day = Math.floor(share * (DAYS - 1))

      drawMap(Math.max(1, share * WIDTH))
      drawPrice(pen, scene.raw, scene.cleaned, day)
      if (labels.price) pen.text(labels.price, 0, 9, { color: WARM.dim })
      if (labels.map) pen.text(labels.map, 0, 122, { color: WARM.dim })
      if (!labels.verdict) return

      pen.text(fill(labels.verdict, { share: `${Math.round(scene.removed[day] * 100)}%` }), 0, 231, { color: WARM.amber })
    },
  }
})
