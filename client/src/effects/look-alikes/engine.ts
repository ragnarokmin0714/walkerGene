import { createDeskPen, signedPercent, turnOf, WARM } from '../core/desk'
import { clamp, mix } from '../core/math'
import { translucent, type Pen } from '../core/pen'
import { createRandom } from '../core/random'
import { READOUT } from '../core/readout'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { AHEAD, createHistory, RECENT, search, type Match, type Search } from './model'
import type { LookAlikesParams } from './types'
import type { Point } from '../core/types'

const WIDTH = READOUT[0]
const CHART = { top: 15, height: 122, now: 228 }
const PROFILE = { top: 152, height: 52 }
/** 每一段看幾秒，以及現在到後來畫幾秒 */
const EACH = 1.7
const DRAW = 0.9

const dayX = (day: number): number => day / (RECENT - 1) * CHART.now
const nextX = (day: number): number => CHART.now + day / AHEAD * (WIDTH - CHART.now)

type ToY = (value: number) => number

/** 每一條線都放得進圖裡的高度 */
function heightOf({ recent, matches }: Search): ToY {
  const now = recent[RECENT - 1]
  const all = [...recent, ...matches.flatMap(({ shape, after }) => [...shape, ...after.map((value) => value + now)])]
  const [low, high] = [Math.min(...all), Math.max(...all)]

  return (value) => CHART.top + CHART.height * mix(0.96, 0.04, (value - low) / (high - low || 1))
}

function drawMatches(pen: Pen, { recent, matches }: Search, toY: ToY, on: number, share: number) {
  const now = recent[RECENT - 1]
  const lineOf = (values: readonly number[], toX: (day: number) => number, base = 0) =>
    values.map((value, day): Point => [toX(day), toY(value + base)])
  const drawOne = ({ shape, after, change }: Match, isOn: boolean) => {
    const color = change > 0 ? WARM.green : WARM.red
    const shown = isOn ? after.slice(0, 2 + Math.floor(share * (AHEAD - 1))) : after
    const path = lineOf(shown, nextX, now)
    const [x, y] = path[path.length - 1]

    pen.poly(lineOf(shape, dayX), translucent(WARM.cyan, isOn ? 0.95 : 0.22), isOn ? 1.8 : 0.9)
    pen.poly(path, translucent(color, isOn ? 1 : 0.4), isOn ? 2.4 : 1)
    pen.disc(x, y, isOn ? 2.6 : 1.5, color)
    if (isOn) pen.glow(x, y, 12, color, 0.8)
  }

  matches.forEach((match, i) => {
    if (i !== on) drawOne(match, false)
  })
  drawOne(matches[on], true)
}

function drawRecent(pen: Pen, recent: readonly number[], toY: ToY) {
  const path = recent.map((value, day): Point => [dayX(day), toY(value)])
  const [x, y] = path[path.length - 1]

  pen.poly(path, translucent(WARM.amber, 0.25), 6)
  pen.poly(path, WARM.amber, 2.4)
  pen.line([CHART.now, CHART.top], [CHART.now, CHART.top + CHART.height], 'rgba(255,255,255,.6)', 1, [3, 3])
  pen.glow(x, y, 17, WARM.amber, 0.9)
  pen.disc(x, y, 3.6, '#fff3d6')
}

/** 下面那條：和過去每一段差多少，越低越像；三角形是挑出來的 */
function drawProfile(pen: Pen, { gaps, matches }: Search, on: number) {
  const most = Math.max(...gaps)
  const bottom = PROFILE.top + PROFILE.height
  const toX = (start: number) => start / (gaps.length - 1) * WIDTH
  const top = (gap: number) => bottom - gap / most * PROFILE.height
  const path: Point[] = []

  for (let i = 0; i < gaps.length; i += 3) path.push([toX(i), top(gaps[i])])
  pen.area([...path, [WIDTH, bottom], [0, bottom]], translucent(WARM.orange, 0.2))
  pen.poly(path, WARM.orange, 0.8)

  for (const { start, change } of matches) {
    pen.triangle(toX(start), bottom + 7, 4, change > 0 ? WARM.green : WARM.red)
  }

  const x = toX(matches[on].start)

  pen.rect(x - 0.75, PROFILE.top - 4, 1.5, PROFILE.height + 4, 'rgba(255,255,255,.75)')
  pen.disc(x, top(gaps[matches[on].start]), 2.8, '#ffffff')
}

export default defineSketch<LookAlikesParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 12)
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const count = Math.round(clamp(initial.count ?? 10, 3, 16))
  let found = search(createHistory(random), count)
  let toY = heightOf(found)
  let time = 0

  return {
    design: READOUT,
    frame: (_, dt) => {
      const { speed = 1, labels = {} } = params()

      time += dt * speed

      if (time > EACH * count) {
        time = 0
        found = search(createHistory(random), count)
        toY = heightOf(found)
      }

      const on = turnOf(time, EACH, count)
      const { change } = found.matches[on]
      const up = found.matches.filter((match) => match.change > 0).length

      pen.rect(CHART.now, CHART.top, WIDTH - CHART.now, CHART.height, 'rgba(255,255,255,.035)')
      drawMatches(pen, found, toY, on, clamp(time % EACH / DRAW))
      drawRecent(pen, found.recent, toY)
      drawProfile(pen, found, on)
      if (labels.recent) pen.text(labels.recent, 0, 9, { color: WARM.amber })
      if (labels.next) pen.text(labels.next, WIDTH, 9, { color: WARM.dim, align: 'right' })
      if (labels.profile) pen.text(labels.profile, 0, 147, { color: WARM.dim })
      pen.text(signedPercent(change * 100), WIDTH, 147, { color: change > 0 ? WARM.green : WARM.red, align: 'right', weight: 800 })
      if (labels.verdict) pen.text(fill(labels.verdict, { count, up }), 0, 230, { color: WARM.text })
    },
  }
})
