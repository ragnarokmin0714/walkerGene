import { createBitmap, createLayer } from '../core/layer'
import { clamp } from '../core/math'
import { createRandom } from '../core/random'
import { createReadoutPen, READOUT, TONE, type ReadoutPen } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { chanceToBuy, COLUMNS, createCrowd, CRITICAL, magnetisation, ROWS, STRIP } from './model'
import type { CrowdLatticeParams } from './types'
import type { Point } from '../core/types'

type Model = ReturnType<typeof createCrowd>['model']
type Labels = NonNullable<CrowdLatticeParams['labels']>

const FIELD = { width: 334, height: 151 }
const INSET = { x: 201, y: 66, width: 128, height: 80 }
const HISTORY = { y: 162, width: 208, height: 70 }
/** 一則消息在畫面上停多久 */
const NEWS_SECONDS = 2.4
const WHITE = '#fff'
const DARK = '#17120a'

/** 人群：綠色買、深色賣，剛改變主意的比較亮；上面蓋一層細格線 */
function createField(pen: ReadoutPen) {
  const bitmap = createBitmap(COLUMNS, ROWS)
  const mesh = createLayer(FIELD.width, FIELD.height)

  const paintMesh = (ctx: CanvasRenderingContext2D) => {
    ctx.beginPath()

    for (let i = 0; i <= COLUMNS; i++) {
      ctx.moveTo(i * FIELD.width / COLUMNS, 0)
      ctx.lineTo(i * FIELD.width / COLUMNS, FIELD.height)
    }

    for (let i = 0; i <= ROWS; i++) {
      ctx.moveTo(0, i * FIELD.height / ROWS)
      ctx.lineTo(FIELD.width, i * FIELD.height / ROWS)
    }

    ctx.strokeStyle = 'rgba(4,8,14,.42)'
    ctx.lineWidth = 0.8
    ctx.stroke()
  }

  return ({ people, changed }: Model, ratio: number) => {
    const image = bitmap((i, pixels, at) => {
      const isBuying = people[i] > 0
      const heat = changed[i] ** 2

      pixels[at] = (isBuying ? 50 : 10) + heat * 150
      pixels[at + 1] = (isBuying ? 214 : 16) + heat * (isBuying ? 20 : 110)
      pixels[at + 2] = (isBuying ? 126 : 32) + heat * (isBuying ? 80 : 120)
      pixels[at + 3] = 255
    })

    pen.ctx.imageSmoothingEnabled = false
    pen.ctx.drawImage(image, 0, 0, FIELD.width, FIELD.height)
    pen.ctx.imageSmoothingEnabled = true
    pen.ctx.drawImage(mesh('mesh', ratio, paintMesh), 0, 0, FIELD.width, FIELD.height)
  }
}

/** 剛出現的消息：一圈往外擴大的黃線，和寫著買或賣的牌子 */
function drawNews(pen: ReadoutPen, { news }: Model, dt: number, { newsBuy, newsSell }: Labels) {
  if (!news) return

  news.age += dt
  if (news.age >= NEWS_SECONDS) return

  const x = news.x * FIELD.width / COLUMNS
  const y = news.y * FIELD.height / ROWS
  const label = news.isSell ? newsSell : newsBuy

  pen.ctx.globalAlpha = clamp(NEWS_SECONDS - news.age)
  pen.ring(x, y, 36, TONE.yellow, 1.6)
  pen.ring(x, y, 36 * clamp(news.age * 2), 'rgba(247,201,52,.5)')

  if (label) {
    pen.rect(x - 32, y - 8, 64, 15, TONE.yellow)
    pen.text(label, x, y + 3.4, { size: 9.4, color: DARK, align: 'center', weight: 800 })
  }

  pen.ctx.globalAlpha = 1
}

/** 左上角：現在是一窩蜂還是各做各的，以及買的人占多少 */
function drawStatus(pen: ReadoutPen, { temperature, lean }: Model, { herding, mixed, buying }: Labels) {
  const isHerding = temperature < CRITICAL
  const label = isHerding ? herding : mixed
  const share = (lean + 1) / 2

  if (label) {
    pen.rect(5, 5, 52, 14, isHerding ? TONE.yellow : TONE.cyan)
    pen.text(label, 31, 15.6, { size: 8.6, color: DARK, align: 'center', weight: 800 })
  }

  pen.rect(5, 24, 82, 5, 'rgba(90,96,120,.9)')
  pen.rect(5, 24, 82 * share, 5, '#7ff0b4')
  pen.rect(46, 22, 1.4, 9, WHITE)
  if (buying) pen.note(`${Math.round(share * 100)}% ${buying}`, 7, 45, { color: WHITE })
}

/** 右下角的小圖：綠線是理論上偏向一邊的程度，黃點是現在的人群 */
function drawInset(pen: ReadoutPen, { temperature, lean }: Model, label?: string) {
  const { x, y, width, height } = INSET
  const toX = (value: number) => x + 6 + (width - 12) * (value - 1.6) / 1.5
  const toY = (value: number) => y + height - 15 - value * 48
  const curve: Point[] = []

  for (let value = 1.6; value <= 3.1; value += 0.02) curve.push([toX(value), toY(magnetisation(value))])

  pen.rect(x, y, width, height, 'rgba(5,9,14,.93)')
  pen.box([x, y, width, height], { stroke: '#2b4a48', radius: 0 })
  pen.poly(curve, TONE.green, 1.5)
  pen.line([toX(CRITICAL), y + 16], [toX(CRITICAL), toY(0)], TONE.red, 1.2)
  pen.text('Tc', toX(CRITICAL), y + height - 4, { size: 7.5, color: TONE.red, align: 'center' })
  pen.glow(toX(temperature), toY(Math.abs(lean)), 10, TONE.yellow, 0.9)
  pen.disc(toX(temperature), toY(Math.abs(lean)), 3, TONE.yellow)
  if (label) pen.text(label, x + 6, y + 11, { size: 8.6, weight: 600 })
  pen.text((temperature / CRITICAL).toFixed(2), x + width - 5, y + 11, {
    size: 8.6, color: TONE.yellow, align: 'right', weight: 600,
  })
}

/** 同一排人隨時間的變化；白線是偏向哪邊，黃線是溫度 */
function createHistory(pen: ReadoutPen) {
  const bitmap = createBitmap(STRIP.columns, STRIP.rows)

  const drawLine = (values: readonly number[], color: string, toY: (value: number) => number) => {
    const line = values.map((value, i): Point => [HISTORY.width - (values.length - i) * 2, toY(value)])

    pen.poly(line, 'rgba(4,8,14,.6)', 4)
    pen.poly(line, color, 1.7)
    pen.disc(HISTORY.width - 1, line[line.length - 1][1], 2.6, color)
  }

  return ({ strip, leans, heats }: Model, label?: string) => {
    const image = bitmap((i, pixels, at) => {
      pixels.set(strip[i] > 0 ? [31, 138, 87, 255] : [11, 20, 32, 255], at)
    })

    pen.ctx.imageSmoothingEnabled = false
    pen.ctx.drawImage(image, 0, HISTORY.y, HISTORY.width, HISTORY.height)
    pen.ctx.imageSmoothingEnabled = true
    drawLine(leans, WHITE, (value) => 197 - value * 26)
    drawLine(heats, TONE.yellow, (value) => 222 - (value - 1) * 50)
    pen.note('M(t)', 4, 171, { color: WHITE })
    pen.note('T / Tc', 34, 171, { color: TONE.yellow })
    pen.note(label, 4, 230, { color: TONE.green })
  }
}

/** 幾個鄰居買進時，自己也買的比例；圓點是數出來的，線是反推的溫度算出來的 */
function drawNeighbours(pen: ReadoutPen, { bought, asked, temperature }: Model, label?: string) {
  const toX = (k: number) => 232 + k * 22
  const toY = (value: number) => 220 - value * 50
  const most = Math.max(...asked)
  const curve: Point[] = []

  for (let k = 0; k <= 4; k += 0.1) curve.push([toX(k), toY(chanceToBuy(k, temperature))])
  pen.poly(curve, TONE.green, 1.6)

  for (let k = 0; k < 5; k++) {
    const y = toY(bought[k] / (asked[k] || 1))

    pen.ring(toX(k), y, 4 + 5 * Math.sqrt(asked[k] / most), 'rgba(160,255,210,.35)')
    pen.disc(toX(k), y, 2.8, WHITE)
    pen.text(String(k), toX(k), 232, { size: 7.5, color: TONE.dim, align: 'center' })
  }

  pen.note(label, 224, 171)
}

export default defineSketch<CrowdLatticeParams>(({ ctx, env, initial, params }) => {
  const { seed = 11, heat = 1.03 } = initial
  const pen = createReadoutPen(ctx, env.fonts)
  const { model, advance } = createCrowd(createRandom(seed), heat)
  const drawField = createField(pen)
  const drawHistory = createHistory(pen)

  return {
    design: READOUT,
    frame: ({ ratio }, dt) => {
      const { speed = 1, labels = {} } = params()
      const step = dt * speed

      advance(step)
      drawField(model, ratio)
      drawNews(pen, model, step, labels)
      drawStatus(pen, model, labels)
      drawInset(pen, model, labels.order)
      drawHistory(model, labels.row)
      drawNeighbours(pen, model, labels.neighbours)
    },
  }
})
