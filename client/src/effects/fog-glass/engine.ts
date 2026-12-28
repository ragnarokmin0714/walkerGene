import { TAU, wave } from '../core/math'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createGlass } from './glass'
import { paintScene } from './people'
import type { FogGlassParams } from './types'
import type { Point } from '../core/types'

/** 設計稿是正方形，外面再用 CSS 裁成圓的 */
const SIZE = 300
/** 手指多粗；多久沒人碰就自己抹一次 */
const [FINGER, IDLE] = [62, 9]

interface Drip {
  x: number
  y: number
  speed: number
  /** 還會流多遠 */
  left: number
}

/** 用手抹一大把：一筆來回的 S 形 */
const sweep = (k: number): Point => [
  SIZE * (0.5 + Math.sin(k * TAU * 2 + 0.6) * 0.2), SIZE * (0.17 + k * 0.66),
]

export default defineSketch<FogGlassParams>(({ ctx, initial, params, redraw }) => {
  const random = createRandom(initial.seed ?? 12)
  const listeners = new AbortController()
  const { canvas } = ctx
  const glass = createGlass(SIZE)
  let drips: Drip[] = []
  let last: Point | null = null
  let time = 0
  let untouched = IDLE - 1.2
  /** 自己抹到哪裡了；1 是抹完 */
  let sweeping = 1

  const drag = (to: Point) => {
    const [fromX, fromY] = last ?? to
    const steps = Math.ceil(Math.hypot(to[0] - fromX, to[1] - fromY) / 6) || 1

    for (let i = 1; i <= steps; i++) {
      glass.wipe([fromX + (to[0] - fromX) * i / steps, fromY + (to[1] - fromY) * i / steps], FINGER / 2)
    }
    // 抹下來的水積在手指下面，重到掛不住就流下去
    if (random.next() < 0.1 && drips.length < 14) {
      drips.push({ x: to[0] + random.range(-16, 16), y: to[1] + FINGER * 0.35, speed: 0, left: random.range(40, 150) })
    }
    last = to
  }

  const wholeSweep = () => {
    last = null
    for (let k = 0; k <= 1; k += 0.02) drag(sweep(k))
    last = null
  }

  const run = (dt: number) => {
    for (const drip of drips) {
      // 水珠走走停停
      drip.speed += (random.range(0, 170) - drip.speed) * dt * 3
      drip.y += drip.speed * dt
      drip.x += random.range(-14, 14) * dt
      drip.left -= drip.speed * dt
      glass.wipe([drip.x, drip.y], 5)
    }
    drips = drips.filter(({ left, y }) => left > 0 && y < SIZE)
  }

  const sweepAlone = (dt: number) => {
    untouched += dt
    if (untouched > IDLE) {
      untouched = 0
      sweeping = 0
      last = null
    }
    if (sweeping === 1) return

    sweeping = Math.min(1, sweeping + dt / 1.7)
    drag(sweep(sweeping + wave(time, 3) * 0.01))
    if (sweeping === 1) last = null
  }

  canvas.addEventListener('pointermove', (event) => {
    const scale = SIZE / canvas.clientWidth

    untouched = 0
    sweeping = 1
    drag([event.offsetX * scale, event.offsetY * scale])
    redraw()
  }, { signal: listeners.signal })
  canvas.addEventListener('pointerleave', () => {
    last = null
  }, { signal: listeners.signal })

  return {
    design: [SIZE, SIZE],
    settle: 0,
    dispose: () => listeners.abort(),
    update: ({ wipes }, previous) => {
      if (wipes !== previous.wipes) wholeSweep()
      untouched = 0
    },
    frame: ({ still }, dt) => {
      time += dt
      if (still) {
        // 動畫停住時，先抹開一次讓人看得到裡面
        if (untouched) wholeSweep()
        untouched = 0
      } else {
        sweepAlone(dt)
        glass.gather(dt)
        run(dt)
      }
      glass.paint(ctx, (pen) => paintScene(pen, params(), SIZE, time + 0.3))
      if (still) return

      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)'
      for (const { x, y } of drips) {
        ctx.beginPath()
        ctx.ellipse(x - 0.8, y - 1, 1.5, 2.4, 0, 0, TAU)
        ctx.fill()
      }
    },
  }
})
