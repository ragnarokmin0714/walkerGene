import { COOL, createDeskPen, turnOf } from '../core/desk'
import { clamp, TAU } from '../core/math'
import { translucent } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import { createGlobe } from './globe'
import { arc, createSky, usersOf } from './sky'
import type { SharedStarsParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [400, 400] as const
/** 每顆星輪到幾秒 */
const TURN = 3.4
const SEGMENTS = 26
const CARD = { bars: 306, floor: 45, height: 26 }
const SHARED = '#ff5a6e'

/** 四角星芒 */
function sparkle(ctx: CanvasRenderingContext2D, [x, y]: Point, size: number) {
  ctx.beginPath()

  for (let i = 0; i < 8; i++) {
    const [angle, radius] = [i * TAU / 8, i % 2 ? size * 0.16 : size]

    ctx.lineTo(x + Math.sin(angle) * radius, y - Math.cos(angle) * radius)
  }

  ctx.fill()
}

export default defineSketch<SharedStarsParams>(({ ctx, env, initial, params }) => {
  const { stars } = initial
  const random = createRandom(initial.seed ?? 9)
  const pen = createDeskPen(ctx, env.fonts, COOL.text)
  const { places, parts, links } = createSky(random, stars)
  const { face, project, draw: drawGlobe } = createGlobe(pen, random)
  let time = 0

  /** 紅線：輪到的那顆星牽出去的比較亮，光點沿著線跑 */
  const drawLinks = (active: number) => {
    links.forEach(({ from, to }, index) => {
      const isMine = parts[from].star === active || parts[to].star === active
      const [start, end] = parts[from].star === active ? [from, to] : [to, from]
      const points = Array.from({ length: SEGMENTS + 1 }, (_, i) => project(arc(parts[start].at, parts[end].at, i / SEGMENTS)))
      const k = (time * 0.55 + index * 0.37) % 1
      const head = project(arc(parts[start].at, parts[end].at, k))

      for (const isFront of [false, true]) {
        ctx.beginPath()
        points.slice(1).forEach(({ at, z }, i) => {
          if (z > 0 !== isFront) return

          ctx.moveTo(...points[i].at)
          ctx.lineTo(...at)
        })
        ctx.strokeStyle = translucent(SHARED, (isMine ? 0.85 : 0.13) * (isFront ? 1 : 0.25))
        ctx.lineWidth = isMine ? 1.3 : 0.8
        ctx.stroke()
      }

      if (isMine) pen.glow(...head.at, 8, '#ffd0d6', head.z > 0 ? 0.95 : 0.3)
    })
  }

  const drawParts = (active: number) => {
    for (const { star, name, at: place } of parts) {
      const { at: [x, y], z } = project(place)
      const isMine = star === active
      const isShared = usersOf(stars, name) > 1
      const home = project(places[star]).at

      if (z < -0.1) continue

      ctx.globalAlpha = clamp(0.3 + z)
      pen.line(home, [x, y], isMine ? 'rgba(200,220,245,.45)' : 'rgba(160,185,220,.16)', 0.8)
      pen.disc(x, y, isMine ? 3 : 1.7, isShared ? SHARED : '#7fd8c8')
      if (isMine) {
        const isRight = x >= home[0]

        pen.text(name, x + (isRight ? 6 : -6), y + 3, { size: 9, align: isRight ? 'left' : 'right' })
      }
    }

    ctx.globalAlpha = 1
  }

  const drawStars = (active: number) => {
    stars.forEach(({ name }, i) => {
      const { at, z } = project(places[i])
      const isMine = i === active

      if (z < -0.1) return

      ctx.globalAlpha = clamp(0.35 + z)
      pen.glow(...at, isMine ? 26 : 15, '#dfeaff', isMine ? 0.9 : 0.6)
      ctx.fillStyle = '#ffffff'
      sparkle(ctx, at, isMine ? 13 + Math.sin(time * 4) : 7)
      if (!isMine) pen.text(name, at[0], at[1] - 11, { size: 8.6, align: 'center', color: COOL.dim })
    })
    ctx.globalAlpha = 1
  }

  /** 左上寫是哪一顆，右上的小長條是每一樣各有幾顆星在用 */
  const drawCard = (active: number) => {
    const { labels: { summary = '', users = '' } = {} } = params()
    const { name, parts: own } = stars[active]
    const counts = own.map((part) => usersOf(stars, part)).sort((a, b) => b - a)
    const width = Math.min(12, (DESIGN[0] - CARD.bars) / Math.max(1, counts.length))

    pen.text(name, 0, 18, { size: 17, weight: 800, font: env.fonts.sans })
    pen.text(fill(summary, { count: own.length, shared: counts.filter((count) => count > 1).length }), 0, 36, { size: 9.6, color: COOL.dim })
    pen.text(users, DESIGN[0], 10, { size: 8.6, color: COOL.dim, align: 'right' })
    counts.forEach((count, i) => {
      const tall = count / stars.length * CARD.height
      const x = DESIGN[0] - (counts.length - i) * width

      pen.rect(x, CARD.floor - tall, width - 2, tall, count > 1 ? SHARED : '#7fd8c8')
      pen.text(String(count), x + (width - 2) / 2, CARD.floor + 9, { size: 7.6, color: COOL.dim, align: 'center' })
    })
  }

  face(places[0], 0, 0, true)

  return {
    design: DESIGN,
    frame: ({ still }, dt) => {
      const step = dt * (params().speed ?? 1)

      time += step

      const active = turnOf(time, TURN, stars.length)

      face(places[active], time, step, still)
      drawGlobe(time)
      drawLinks(active)
      drawParts(active)
      drawStars(active)
      drawCard(active)
    },
  }
})
