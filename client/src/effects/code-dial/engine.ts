import { clamp, TAU } from '../core/math'
import { defineSketch } from '../core/sketch'
import { nearest, RINGS, ringsOf } from './dial'
import type { CodeDialParams } from './types'

/** 開鎖時，後一圈比前一圈晚幾秒 */
const STAGGER = 0.16
/** 全部對齊之後，光開著幾秒 */
const HOLD = 2.6
const TOP = -Math.PI / 2
const SUN = '#ffd93b'

export default defineSketch<CodeDialParams>(({ ctx, env, initial, params, redraw }) => {
  let rings = ringsOf(initial.code)
  const turns = Array.from({ length: RINGS }, (_, i) => ({ at: rings[i].angle, speed: 0 }))
  let time = 0
  /** 開始開鎖的時刻；沒在開就是 null */
  let opened: number | null = null

  const targetOf = (i: number): number => {
    if (opened !== null && time - opened > i * STAGGER) return 0

    // 等著的時候每一圈各自慢慢晃
    return rings[i].angle + Math.sin(time * (0.35 + i * 0.07) + i * 1.7) * 0.12
  }

  const ring = (i: number, radius: number, thick: number, isLit: boolean) => {
    const { gap, ticks } = rings[i]
    const start = TOP + turns[i].at + gap / 2
    const ink = isLit ? SUN : 'rgba(255,255,255,0.9)'

    ctx.strokeStyle = ink
    ctx.lineWidth = i % 3 === 0 ? thick : thick * 0.34
    ctx.beginPath()
    ctx.arc(0, 0, radius, start, start + TAU - gap)
    ctx.stroke()
    if (i % 3 === 0) return

    ctx.lineWidth = 1
    ctx.beginPath()
    for (let n = 0; n <= ticks; n++) {
      const angle = start + (TAU - gap) * n / ticks
      const length = n % 6 ? thick * 0.55 : thick

      ctx.moveTo(Math.cos(angle) * (radius - thick * 0.4), Math.sin(angle) * (radius - thick * 0.4))
      ctx.lineTo(Math.cos(angle) * (radius - thick * 0.4 - length), Math.sin(angle) * (radius - thick * 0.4 - length))
    }
    ctx.stroke()
  }

  /** 代號繞著外圈一直重複 */
  const inscribe = (radius: number, size: number) => {
    const text = `${params().code || '????'} · `
    const letters = Array.from(text.repeat(Math.max(1, Math.floor(TAU * radius / (size * 0.78 * Array.from(text).length)))))

    ctx.font = `700 ${size}px ${env.fonts.mono}`
    ctx.fillStyle = 'rgba(255,255,255,0.86)'
    ctx.textAlign = 'center'
    letters.forEach((letter, i) => {
      ctx.save()
      ctx.rotate(i / letters.length * TAU + time * 0.05)
      ctx.fillText(letter, 0, -radius)
      ctx.restore()
    })
  }

  /** 八個缺口都對到正上方，光就照得進中心 */
  const beam = (radius: number, amount: number) => {
    const light = ctx.createLinearGradient(0, -radius, 0, 0)

    light.addColorStop(0, `rgba(255,217,59,${amount * 0.9})`)
    light.addColorStop(1, `rgba(255,255,255,${amount})`)
    ctx.fillStyle = light
    ctx.beginPath()
    ctx.moveTo(-radius * 0.15, -radius)
    ctx.lineTo(radius * 0.15, -radius)
    ctx.lineTo(0, 0)
    ctx.fill()
  }

  return {
    settle: 1.5,
    update: ({ code, open }, previous) => {
      if (code !== previous.code) {
        rings = ringsOf(code)
        opened = null
      }
      if (open && open !== previous.open) opened = time
      redraw()
    },
    frame: ({ width, height, still }, dt) => {
      const full = Math.min(width, height) / 2 - 4
      const [outer, thick] = [full * 0.86, full * 0.055]

      time += dt
      if (opened !== null && !still && time - opened > RINGS * STAGGER + HOLD) opened = null
      turns.forEach((turn, i) => {
        const goal = opened !== null && still ? 0 : targetOf(i)

        if (still) turn.at = goal
        turn.speed = (turn.speed + (nearest(turn.at, goal) - turn.at) * 60 * dt) * Math.exp(-dt * 9)
        turn.at += turn.speed * dt
      })

      const aligned = turns.filter(({ at }) => Math.abs(nearest(at, 0) - at) < 0.05).length
      const light = opened === null ? 0 : still ? 1 : clamp((time - opened - RINGS * STAGGER) * 3)

      ctx.translate(width / 2, height / 2)
      inscribe(full * 0.91, Math.max(9, full * 0.062))
      if (light) beam(outer, light)
      turns.forEach((_, i) => ring(i, outer - i * outer * 0.105, thick, opened !== null && aligned > i))
      ctx.fillStyle = light ? SUN : 'rgba(255,255,255,0.9)'
      ctx.beginPath()
      ctx.arc(0, 0, full * (0.05 + light * 0.03), 0, TAU)
      ctx.fill()
    },
  }
})
