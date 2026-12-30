import { clamp } from '../core/math'
import { isDry } from './trail'
import type { Footing, Stamp } from './sole'

type GuestStep = Footing & {
  /** 踩下去幾秒了 */
  age: number
}

interface Ground {
  /** 路上的腳印多長；跟著滑鼠的這一個人腳比較小 */
  length: number
  /** 畫面上緣在整頁的哪裡 */
  top: number
  ratio: number
  /** 不能踩的地方 */
  dry: readonly DOMRect[]
}

/** 幾秒踩一步、幾秒後消失 */
const [PACE, FADE] = [0.17, 4.5]

/** 另外一個人：跟著滑鼠走，走過的腳印過一會兒就不見 */
export function createGuest(canvas: HTMLCanvasElement, stamp: Stamp, signal: AbortSignal) {
  let steps: GuestStep[] = []
  let target: { x: number, y: number } | null = null
  let wait = 0
  let pageTop = 0

  window.addEventListener('pointermove', ({ clientX, clientY, pointerType }) => {
    if (pointerType !== 'mouse') return

    const { left, top } = canvas.getBoundingClientRect()

    target = { x: clientX - left, y: clientY - top + pageTop }
  }, { signal, passive: true })

  /** 往滑鼠走一步，離得夠遠才走 */
  const walk = (stride: number, dt: number) => {
    wait -= dt
    for (const step of steps) step.age += dt
    steps = steps.filter(({ age }) => age < FADE)
    if (!target || wait > 0) return

    const last = steps.at(-1) ?? { x: target.x - stride * 3, y: target.y + stride, foot: -1 as const }
    const [dx, dy] = [target.x - last.x, target.y - last.y]
    const distance = Math.hypot(dx, dy)

    if (distance < stride * 1.2) return

    // 滑鼠跑太遠就從近一點的地方追，不要一路走到天荒地老
    const reach = stride + Math.max(0, distance - stride * 7)

    steps.push({
      x: last.x + dx / distance * reach, y: last.y + dy / distance * reach,
      heading: Math.atan2(dx, -dy), foot: last.foot === 1 ? -1 : 1, age: 0,
    })
    wait = PACE
  }

  return ({ length, top, ratio, dry }: Ground, dt: number) => {
    pageTop = top
    walk(length * 0.8, dt)
    for (const step of steps) {
      if (!isDry(dry, step, length * 0.3)) stamp(step, length * 0.62, 0.55 * clamp((FADE - step.age) / 2), length * ratio)
    }
  }
}
