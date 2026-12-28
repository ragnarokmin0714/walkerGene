import { clamp, mix, smooth } from '../core/math'
import { createPaperPen, PAPER } from '../core/paper'
import { translucent, type Pen } from '../core/pen'
import { createRandom, type Random } from '../core/random'
import { defineSketch } from '../core/sketch'
import type { CardLinksParams, LinkCard } from './types'
import type { Point } from '../core/types'

const DESIGN = [331, 260] as const
const CARD = { width: 108, height: 40 }
/** 名稱的字級，以及一張牌放得下多寬的名稱 */
const NAME = { size: 10.6, weight: 800, width: 92 }
const COLORS = [PAPER.blue, PAPER.pink, PAPER.wine, PAPER.brown, PAPER.mint, PAPER.violet, PAPER.magenta]
/** 桌上可以放牌的十個位置；牌比位置少，才有地方可以搬 */
const SLOTS: readonly Point[] = [
  [8, 10], [200, 14], [96, 60], [8, 110], [58, 160], [12, 210], [148, 212], [205, 118], [196, 164], [112, 110],
]
const LINKS = [[0, 2], [2, 3], [3, 0], [0, 4], [4, 6], [5, 6], [1, 2], [3, 6], [1, 4], [0, 5]] as const
/** 游標抓著牌的哪裡 */
const GRIP: Point = [66, 26]
/** 移過去、停一下、搬牌、放下來等著，各幾秒 */
const REACH = 0.7
const PAUSE = 0.75
const CARRY = 1.1
const REST = 2.6

interface Placed {
  at: Point
  slot: number
}

/** 游標先移到一張牌上，再把它搬到空的位置，然後換下一張 */
function createDealer(random: Random) {
  const cards = COLORS.map((_, i): Placed => ({ at: SLOTS[i], slot: i }))
  let held = 0
  let isCarrying = false
  let clock = 0
  let cursor: Point = [150, 120]
  let from: Point = cursor
  let to: Point = cursor
  const between = (a: Point, b: Point, k: number): Point => [mix(a[0], b[0], k), mix(a[1], b[1], k)]
  const grip = ([x, y]: Point): Point => [x + GRIP[0], y + GRIP[1]]

  const reach = () => {
    const card = cards[held]

    cursor = between(from, grip(card.at), smooth(clamp(clock / REACH)))
    if (clock <= PAUSE) return

    const free = SLOTS.map((_, i) => i).filter((i) => !cards.some(({ slot }) => slot === i))

    card.slot = random.pick(free)
    from = card.at
    to = SLOTS[card.slot]
    isCarrying = true
    clock = 0
  }

  const carry = () => {
    const card = cards[held]
    const k = smooth(clamp(clock / CARRY))
    const [x, y] = between(from, to, k)

    card.at = [x, y - Math.sin(Math.PI * k) * 8]
    cursor = grip(card.at)
    if (clock <= REST) return

    held = (held + 1 + random.index(cards.length - 1)) % cards.length
    from = cursor
    isCarrying = false
    clock = 0
  }

  return {
    cards,
    advance: (dt: number) => {
      clock += dt
      if (isCarrying) carry()
      else reach()
    },
    state: () => ({ held, isCarrying, cursor }),
  }
}

/** 兩張牌之間的彎線與兩個往前跑的點 */
function drawLink(pen: Pen, [a, b]: readonly [Point, Point], isOn: boolean, phase: number) {
  const { ctx } = pen
  const [ax, ay, bx, by] = [a[0] + CARD.width / 2, a[1] + CARD.height / 2, b[0] + CARD.width / 2, b[1] + CARD.height / 2]
  const [mx, my] = [(ax + bx) / 2 + (ay - by) * 0.18, (ay + by) / 2 + (bx - ax) * 0.12]

  ctx.beginPath()
  ctx.moveTo(ax, ay)
  ctx.quadraticCurveTo(mx, my, bx, by)
  ctx.strokeStyle = isOn ? 'rgba(40,36,28,.85)' : 'rgba(90,86,66,.45)'
  ctx.lineWidth = isOn ? 1.5 : 1
  ctx.stroke()

  for (const offset of [0, 0.5]) {
    const u = (phase + offset) % 1
    const w = 1 - u

    pen.disc(
      w * w * ax + 2 * u * w * mx + u * u * bx,
      w * w * ay + 2 * u * w * my + u * u * by,
      isOn ? 3 : 2.2,
      isOn ? PAPER.ink : '#6b6754',
    )
  }
}

interface CardLook {
  color: string
  isOn: boolean
  /** 名稱的字級 */
  size: number
}

function drawCard(pen: Pen, { name, notes }: LinkCard, [x, y]: Point, { color, isOn, size }: CardLook) {
  pen.rect(x, y, CARD.width, CARD.height, '#e3dec4')
  pen.rect(x, y, CARD.width, CARD.height, translucent(color, isOn ? 0.52 : 0.22))
  pen.rect(x, y, 4, CARD.height, color)
  if (isOn) pen.box([x - 0.75, y - 0.75, CARD.width + 1.5, CARD.height + 1.5], { stroke: color, radius: 2, lineWidth: 1.5 })
  pen.text(name, x + 10, y + 16, { size, weight: NAME.weight })
  if (!notes) return

  pen.text(notes[0], x + 10, y + 30, { size: 9, color: '#5d5a48' })
  pen.text(notes[1], x + CARD.width - 6, y + 30, { size: 9, color: '#5d5a48', align: 'right' })
}

function drawCursor(pen: Pen, [x, y]: Point) {
  const arrow: Point[] = [[x, y], [x, y + 16], [x + 4, y + 12.5], [x + 9, y + 12]]

  pen.area(arrow, PAPER.ink)
  pen.poly([...arrow, arrow[0]], PAPER.sheet, 1)
}

export default defineSketch<CardLinksParams>(({ ctx, env, initial, params }) => {
  const pen = createPaperPen(ctx, env.fonts)
  const dealer = createDealer(createRandom(initial.seed ?? 8))
  let time = 0

  /** 名稱太長就縮小，不要超出牌的邊緣 */
  const fit = (name: string): number => {
    ctx.font = `${NAME.weight} ${NAME.size}px ${env.fonts.mono}`

    return NAME.size * Math.min(1, NAME.width / Math.max(1, ctx.measureText(name).width))
  }

  return {
    design: DESIGN,
    frame: (_, dt) => {
      const { speed = 1, cards = [] } = params()

      time += dt * speed
      dealer.advance(dt * speed)

      const { held, isCarrying, cursor } = dealer.state()

      LINKS.forEach(([a, b], i) => {
        drawLink(pen, [dealer.cards[a].at, dealer.cards[b].at], a === held || b === held, time * 0.28 + i * 0.17)
      })

      // 搬動的那一張最後畫，才會在最上面
      const order = COLORS.map((_, i) => i).filter((i) => i !== held).concat(held)

      for (const i of order) {
        const card = cards[i]

        if (!card) continue

        drawCard(pen, card, dealer.cards[i].at, { color: COLORS[i], isOn: isCarrying && i === held, size: fit(card.name) })
      }

      if (cards.length) drawCursor(pen, cursor)
    },
  }
})
