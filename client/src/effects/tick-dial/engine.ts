import { clamp, ease, TAU } from '../core/math'
import { createPaperPen, PAPER } from '../core/paper'
import { defineSketch } from '../core/sketch'
import type { DialGroup, TickDialParams } from './types'
import type { Point } from '../core/types'

const DESIGN = [344, 222] as const
const [X, Y] = [DESIGN[0] / 2, DESIGN[1] / 2]
const IDLE = '#c2bda6'
const EMPTY = '#dcd7bd'
const GROUPS: readonly DialGroup[] = [
  { value: 9, ticks: 15, color: PAPER.wine, idle: 'rgba(201,79,128,.85)' },
  { value: 8, ticks: 15, color: '#b03a6a', idle: 'rgba(208,122,160,.85)' },
  { value: 8, ticks: 12, color: PAPER.pink, idle: 'rgba(217,165,207,.85)' },
  { value: 9, ticks: 12, color: PAPER.violet },
  { value: 7, ticks: 10, color: PAPER.blue },
  { value: 10, ticks: 12, color: PAPER.mint },
  { value: 9, ticks: 15, color: PAPER.green },
  { value: 61, ticks: 30, color: PAPER.brown },
]
/** 每一組停幾秒；指針提早一點走完，留時間看數字 */
const STAY = 3.4
const HURRY = 1.2
/** 刻度從這一秒開始，花 GROW 秒依序上色 */
const WAIT = 0.784
const GROW = 5.6
const FOLLOW = 0.12
/** 每隔幾格在外圈畫一條短線 */
const MARK_EVERY = 11

export default defineSketch<TickDialParams>(({ ctx, env, initial, params }) => {
  const { groups = GROUPS } = initial
  const pen = createPaperPen(ctx, env.fonts)
  const owners = groups.flatMap(({ ticks }, i) => Array.from({ length: ticks }, () => i))
  const total = owners.length
  const starts = groups.map((_, i) => groups.slice(0, i).reduce((sum, { ticks }) => sum + ticks, 0))
  const sum = groups.reduce((all, { value }) => all + value, 0)
  /** 每一格伸長了幾成 */
  const heights = owners.map(() => 0)
  let time = 0
  let active = 0
  let progress = 0
  let needle = 0

  /** 從圓心往第 at 格的方向走 radius */
  const toward = (at: number, radius: number): Point => {
    const angle = at / total * TAU - TAU / 4

    return [X + Math.cos(angle) * radius, Y + Math.sin(angle) * radius]
  }

  const advance = (step: number, still: boolean) => {
    time += step
    progress += step / STAY

    if (progress > 1) {
      progress = 0
      active = (active + 1) % groups.length
    }

    const goal = starts[active] + Math.min(0.999, progress * HURRY) * groups[active].ticks
    // 從最後一格回到第一格時往前走，不要倒退一整圈
    const distance = goal - needle < -total / 2 ? goal - needle + total : goal - needle

    needle = still ? goal : (needle + ease(0, distance, step, FOLLOW) + total) % total
  }

  const drawTicks = (step: number, still: boolean, shown: number) => {
    owners.forEach((owner, i) => {
      const isOn = owner === active
      const goal = (isOn ? 1 : 0) + Math.max(0, 1 - Math.abs(i - needle) / 2.2) * 0.6
      const { color, idle = IDLE } = groups[owner]

      heights[i] = still ? goal : ease(heights[i], goal, step, FOLLOW)
      pen.line(
        toward(i + 0.5, 64),
        toward(i + 0.5, 78 + heights[i] * 5),
        i / total >= shown ? EMPTY : isOn ? color : idle,
        2.5,
      )
      if (i % MARK_EVERY === 0) pen.line(toward(i + 0.5, 85), toward(i + 0.5, 91), '#8f8b72', 1.1)
    })
  }

  const drawNames = () => {
    groups.forEach(({ name, ticks }, i) => {
      if (!name) return

      const [x, y] = toward(starts[i] + ticks / 2, 98)
      const [dx, dy] = [(x - X) / 98, (y - Y) / 98]

      pen.text(name, x, y + 3 + (dy > 0.8 ? 6 : 0), {
        size: 9.4,
        color: i === active ? PAPER.ink : '#6b6754',
        align: dx > 0.25 ? 'left' : dx < -0.25 ? 'right' : 'center',
        weight: i === active ? 800 : 400,
      })
    })
  }

  return {
    design: DESIGN,
    settle: WAIT + GROW + 0.5,
    frame: ({ still }, dt) => {
      const { speed = 1, labels = {} } = params()
      const step = dt * speed

      advance(step, still)

      const shown = clamp((time - WAIT) / GROW)
      const isCounting = shown < 1

      drawTicks(step, still, shown)
      drawNames()
      pen.line(toward(needle, 36), toward(needle, 58), '#6b6754', 1.6)
      pen.disc(...toward(needle, 58), 3.2, PAPER.ink)
      pen.line(toward(needle, 63), toward(needle, 84), PAPER.ink, 2.6)
      pen.text(String(isCounting ? Math.round(shown * sum) : groups[active].value), X, Y + 8, {
        size: 28, color: isCounting ? PAPER.violet : groups[active].color, align: 'center', weight: 800,
      })
      pen.text((isCounting ? labels.total : labels.unit) ?? '', X, Y + 24, { color: '#4b4839', align: 'center' })
    },
  }
})
