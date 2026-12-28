import { COOL, createDeskPen, signedPercent } from '../core/desk'
import { clamp, mix, smooth } from '../core/math'
import { bezier } from '../core/path'
import { translucent, type Pen } from '../core/pen'
import { createRandom } from '../core/random'
import { average } from '../core/series'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { createDecisions, LATER, type Decision, type Verdict } from './model'
import type { ScoreLadderParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [400, 352] as const
const ROW = { first: 34, height: 41, count: 7 }
const BADGE = { x: 52, width: 38, height: 30 }
const TEXT_X = 99
const METER = { x: 196, width: 104, top: 11, height: 8 }
const SPARK = { x: 312, width: 44, top: 9, height: 22 }
/** 每隔幾秒進來一個；線飛多久才落地、整排往下移花幾秒 */
const EVERY = 1.7
const FLY = 0.75
const DROP = 0.4
/** 落地之後，後來的走勢花幾秒畫完 */
const UNFOLD = 5
/** 平均值看最近幾個 */
const REMEMBER = 60
const PART_COLORS = [COOL.blue, COOL.teal, '#a78bfa'] as const
const COLOR: Record<Verdict, string> = { take: COOL.gold, skip: '#d98a3d', stop: COOL.red }

interface Row extends Decision {
  /** 出現之後過了幾秒 */
  age: number
  /** 從左邊哪個高度飛過來 */
  from: number
}

/** 從左邊飛到這一列的線；落地之後留著，越舊越淡 */
function drawFlight(pen: Pen, { from, age, verdict }: Row, y: number) {
  const k = smooth(clamp(age / FLY))
  const to = y + ROW.height / 2
  const at = (share: number): Point => [
    bezier(share, [0, 34, 14, BADGE.x]), bezier(share, [from, from, to, to]),
  ]
  const points = Array.from({ length: 25 }, (_, i) => at(k * i / 24))
  const color = COLOR[verdict]
  const [x, headY] = points[points.length - 1]
  const alpha = clamp(0.95 - age / (EVERY * ROW.count) * 0.9, 0.06, 1)

  pen.poly(points, translucent(color, alpha), age < EVERY ? 1.8 : 1.1)
  pen.disc(2.5, from, 2.5, translucent(color, alpha))
  if (k >= 1) return

  pen.glow(x, headY, 14, color)
  pen.disc(x, headY, 2.2, '#ffffff')
}

/** 三項的分數接成一條，直線是要過的那一關 */
function drawMeter(pen: Pen, { parts, verdict }: Row, y: number, level: number, k: number) {
  let x = METER.x

  pen.rect(METER.x, y + METER.top, METER.width, METER.height, '#17212a')
  parts.forEach((part, i) => {
    const width = part / 100 * METER.width * k

    pen.rect(x, y + METER.top, Math.max(0, width - 1), METER.height, translucent(PART_COLORS[i], verdict === 'take' ? 1 : 0.6))
    x += width
  })
  pen.rect(x - 1, y + METER.top - 3, 2, METER.height + 6, '#ffffff')
  pen.line(
    [METER.x + level / 100 * METER.width, y + METER.top - 5],
    [METER.x + level / 100 * METER.width, y + METER.top + METER.height + 5], COOL.gold, 1.2, [2, 2],
  )
}

/** 後來怎麼走：一步一步畫出來，右邊是到目前為止的漲跌 */
function drawLater(pen: Pen, { later, age, verdict }: Row, y: number) {
  const shown = Math.max(2, Math.round(clamp((age - FLY) / UNFOLD) * LATER))
  const values = later.slice(0, shown)
  const [low, high] = [Math.min(...later), Math.max(...later)]
  const value = values[shown - 1]
  const color = value < 0 ? COOL.red : COOL.green
  const toY = (at: number) => y + SPARK.top + (1 - (at - low) / (high - low || 1)) * SPARK.height
  const points = values.map((at, i): Point => [SPARK.x + i / (LATER - 1) * SPARK.width, toY(at)])

  pen.line([SPARK.x, toY(0)], [SPARK.x + SPARK.width, toY(0)], '#2b3a42', 1, [2, 2])
  pen.poly(points, color, 1.4)
  pen.disc(...points[points.length - 1], 1.9, '#ffffff')
  pen.text(signedPercent(value), DESIGN[0], y + 24, {
    size: 10, align: 'right', weight: 800, color: verdict === 'take' ? color : COOL.dim,
  })
}

export default defineSketch<ScoreLadderParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 9)
  const pen = createDeskPen(ctx, env.fonts, COOL.text)
  const next = createDecisions(random)
  const rows: Row[] = []
  let wait = EVERY

  const push = (age = 0) => {
    rows.unshift({ ...next(clamp(params().pass ?? 62, 40, 80)), age, from: random.range(120, 330) })
    if (rows.length > REMEMBER) rows.pop()
  }

  const run = (dt: number) => {
    for (const row of rows) row.age += dt
    for (wait -= dt; wait <= 0; wait += EVERY) push()
  }

  /** 收下的和沒收的，走完之後平均各是多少 */
  const averages = () => {
    const done = rows.filter(({ age }) => age > UNFOLD + FLY)
    const mean = (isTaken: boolean) => {
      const ends = done.filter(({ verdict }) => (verdict === 'take') === isTaken).map(({ later }) => later[LATER - 1])

      return signedPercent(ends.length ? average(ends) : 0)
    }

    return { taken: mean(true), passed: mean(false) }
  }

  const drawRow = (row: Row, y: number, level: number) => {
    const { labels: { name = '#{id}', take = '', skip = '', stop = '', enough = '', short = '', full = '' } = {} } = params()
    const { id, score, verdict, age } = row
    const color = COLOR[verdict]
    const k = smooth(clamp((age - FLY * 0.6) / 0.5))
    const verdicts = { take: [take, enough], skip: [skip, short], stop: [stop, full] }[verdict]

    ctx.globalAlpha = clamp(age / DROP) * (0.15 + 0.85 * k)
    pen.box([BADGE.x, y + 1, DESIGN[0] - BADGE.x + 4, ROW.height - 4], {
      fill: translucent(color, 0.07 + 0.25 * Math.exp(-Math.max(0, age - FLY) * 3)), radius: 3,
    })
    pen.box([BADGE.x, y + 4.5, BADGE.width, BADGE.height], { fill: color, radius: 3 })
    pen.text(String(Math.round(score * k)), BADGE.x + BADGE.width / 2, y + 26, { size: 18, weight: 800, color: '#0c1114', align: 'center' })
    pen.text(verdicts[0], TEXT_X, y + 17, { size: 10.6, color, weight: 800 })
    pen.text(fill(name, { id }), METER.x - 8, y + 17, { size: 8.8, color: COOL.dim, align: 'right' })
    pen.text(fill(verdicts[1], { gap: Math.abs(score - level) }), TEXT_X, y + 30, { size: 8.8 })
    drawMeter(pen, row, y, level, k)
    drawLater(pen, row, y)
    ctx.globalAlpha = 1
  }

  const drawHeading = (level: number) => {
    const { labels: { parts = ['', '', ''], rule = '' } = {} } = params()
    let x = BADGE.x

    parts.forEach((part, i) => {
      pen.rect(x, 8, 8, 8, PART_COLORS[i])
      pen.text(part, x + 12, 16, { color: COOL.dim })
      x += 22 + ctx.measureText(part).width
    })
    pen.text(fill(rule, { level }), DESIGN[0], 16, { color: COOL.gold, align: 'right' })
  }

  for (let i = 0; i < 30; i++) push((30 - i) * EVERY)

  return {
    design: DESIGN,
    settle: 1,
    frame: (_, dt) => {
      const { speed = 1, pass: asked = 62, labels: { note = '' } = {} } = params()
      const level = Math.round(clamp(asked, 40, 80))

      run(dt * speed)
      drawHeading(level)

      const shift = 1 - smooth(clamp(rows[0].age / DROP))
      const place = (i: number) => ROW.first + (i - shift) * ROW.height

      pen.clip([0, ROW.first, DESIGN[0] + 4, ROW.count * ROW.height], () => {
        rows.slice(0, ROW.count + 1).forEach((row, i) => drawRow(row, place(i), level))
        rows.slice(0, ROW.count).forEach((row, i) => drawFlight(pen, row, place(i)))
      })
      pen.text(fill(note, averages()), BADGE.x, mix(ROW.first + ROW.count * ROW.height, DESIGN[1], 0.75), { color: COOL.dim })
    },
  }
})
