import { createLayer } from '../core/layer'
import { clamp, smooth } from '../core/math'
import { createPen, type Pen } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { drawHall, FLOOR, type Plate } from './hall'
import { drawBough, drawBushes, drawCypress, drawLamp, drawTree } from './plants'
import { createBirds, drawArcs, drawCloud } from './sky'
import type { EngravingParams } from './types'
import type { StageView } from '../core/stage'

const [HEIGHT, MIN_WIDTH] = [FLOOR, 330]
/** 畫面比這個寬，講堂就靠右，左邊留給文字 */
const [WIDE, FROM_RIGHT] = [640, 262]
/** 整張圖刻出來要幾秒 */
const CARVE = 3.4
/** 刻線在平常密度下隔多遠；雲飄過去的寬度 */
const [GAP, DRIFT] = [2.5, 26]
const [INK, PAPER] = ['#35275f', '#e6dcfb']

export default defineSketch<EngravingParams>(({ ctx, env, initial, params }) => {
  const seed = initial.seed ?? 9
  const drawBirds = createBirds(createRandom(seed + 1))
  const penOn = (surface: CanvasRenderingContext2D): Pen => createPen(surface, { font: env.fonts.sans, size: 10, color: INK, glow: [[0.3, '66'], [0.6, '22']] })
  const pen = penOn(ctx)
  let time = 0
  let layers = { width: 0, clouds: createLayer(1, 1), hall: createLayer(1, 1) }

  const plateOn = (surface: CanvasRenderingContext2D): Plate => {
    const { ink = INK, paper = PAPER, light = -0.5, density = 1 } = params()

    return { pen: penOn(surface), random: createRandom(seed), ink, paper, light, gap: GAP / density }
  }

  const paintClouds = (surface: CanvasRenderingContext2D, middle: number) => {
    const plate = plateOn(surface)

    surface.translate(middle, 0)
    for (const [x, y, size] of [[-190, 112, 58], [-300, 168, 44], [120, 96, 50], [-90, 176, 40], [-430, 132, 36], [230, 150, 46]] as const) drawCloud(plate, x, y, size)
  }

  const paintHall = (surface: CanvasRenderingContext2D, width: number, middle: number) => {
    const plate = plateOn(surface)
    const right = width - middle

    surface.translate(middle, 0)
    drawHall(plate)
    drawBushes(plate, 126, right)
    for (const [x, height] of [[-134, 62], [-148, 46], [134, 74], [150, 54]] as const) drawCypress(plate, x, height)
    drawLamp(plate, 176)
    // 愈左邊的樹愈遠，也就愈淡
    for (const [x, size, dark] of [[-420, 66, 0.4], [-336, 92, 0.6], [-232, 128, 0.85]] as const) drawTree(plate, x, size, dark)
    drawBushes(plate, -300, -150)
    drawBough(plate, right)
  }

  /** 換了寬度就重開兩張圖層；同樣的設定只會刻一次 */
  const layersFor = ({ width, ratio }: StageView, middle: number) => {
    const { ink, paper, light, density } = params()
    const key = [ink, paper, light, density].join()

    if (layers.width !== width) layers = { width, clouds: createLayer(width + DRIFT * 2, HEIGHT), hall: createLayer(width, HEIGHT) }

    return {
      clouds: layers.clouds(key, ratio, (surface) => paintClouds(surface, middle + DRIFT)),
      hall: layers.hall(key, ratio, (surface) => paintHall(surface, width, middle)),
    }
  }

  return {
    designWidth: (width, height) => height ? Math.max(MIN_WIDTH, HEIGHT * width / height) : width,
    settle: CARVE + 0.5,
    frame: (view, dt) => {
      const { ink = INK, paper = PAPER, speed = 1 } = params()
      const { width, height } = view
      const middle = width > WIDE ? width - FROM_RIGHT : width / 2
      const { clouds, hall } = layersFor(view, middle)
      const carved = smooth(clamp(time / CARVE)) * (width + 60)

      time += dt * speed
      pen.rect(0, 0, width, height, paper)
      ctx.translate(0, height - HEIGHT)
      ctx.drawImage(clouds, -DRIFT + Math.sin(time * 0.05) * DRIFT, 0, width + DRIFT * 2, HEIGHT)
      drawArcs(pen, ink, middle - 150, time)
      drawBirds(pen, ink, middle - 190, time)
      pen.clip([0, 0, carved, HEIGHT], () => ctx.drawImage(hall, 0, 0, width, HEIGHT))
      // 刻到哪裡，那裡就有一道亮光
      if (carved < width) pen.glow(carved, HEIGHT * 0.6, 120, '#ffffff', 0.8)
    },
  }
})
