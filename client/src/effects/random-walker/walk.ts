import { ease, normalCdf } from '../core/math'
import type { Random } from '../core/random'

/** 一趟走幾步，以及每一步的標準差 */
export const STEPS = 300
export const SIGMA = 6.3

const SAMPLE_INTERVAL = 0.05
const TRAIL = 46
const MAX_CROSSINGS = 8

export interface Crossing {
  left: number
  position: number
  upward: boolean
}

export interface Walk {
  /** 還剩幾步 */
  left: number
  position: number
  /** 依目前的動量，預估下一刻會偏多少 */
  lead: number
  /** 停在線上方的機率，已經平滑過 */
  chance: number
  path: (readonly [left: number, position: number])[]
  trail: number[]
  crossings: Crossing[]
  advance: (dt: number, speed: number) => void
}

/** 剩下的步數還能讓位置偏多少（一個標準差） */
export const spreadOf = (left: number): number => SIGMA * Math.sqrt(Math.max(left, 0.6))

export function createWalk(random: Random): Walk {
  let momentum = 0
  let wait = 0
  let target = 0.5

  const restart = (walk: Walk) => {
    walk.left = STEPS
    walk.position = 0
    walk.path = []
    walk.crossings = []
    momentum = random.gauss()
    target = 0.5
  }

  const move = (walk: Walk, dt: number, steps: number) => {
    const before = walk.position

    walk.left -= steps
    momentum = ease(momentum, 0, steps, 9) + random.gauss() * 0.42 * Math.sqrt(steps)

    // 偶爾被推一把，多半推回線的方向
    if (random.next() < dt * 0.34) {
      const away = random.next() < 0.7 ? 1 : -1

      momentum += (walk.position > 0 ? -1 : 1) * away * random.range(2.5, 6)
    }

    walk.position += momentum * steps * 0.55 + random.gauss() * SIGMA * 0.55 * Math.sqrt(steps)
    walk.position *= 1 - steps * 0.004
    walk.lead = ease(walk.lead, momentum * 5, dt, 0.3)
    target = normalCdf((walk.position + walk.lead) / spreadOf(walk.left))

    if (before * walk.position < 0) {
      walk.crossings.push({ left: walk.left, position: walk.position, upward: walk.position > 0 })
      if (walk.crossings.length > MAX_CROSSINGS) walk.crossings.shift()
    }
  }

  return {
    left: STEPS,
    position: 0,
    lead: 0,
    chance: 0.5,
    path: [],
    trail: [],
    crossings: [],
    advance(dt, speed) {
      move(this, dt, dt * speed)
      if (this.left <= 0) restart(this)

      this.chance = ease(this.chance, target, dt, 0.22)
      wait -= dt
      if (wait >= 0) return

      wait += SAMPLE_INTERVAL
      this.path.push([this.left, this.position])
      this.trail.push(this.position + this.lead)
      if (this.trail.length > TRAIL) this.trail.shift()
    },
  }
}
