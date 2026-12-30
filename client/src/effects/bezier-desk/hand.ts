import { clamp, mix, smooth, TAU } from '../core/math'
import { createRandom } from '../core/random'
import type { Point } from '../core/types'

/** 畫板的大小 */
export const BOARD = { width: 400, height: 330 }

/** 多近算抓到控制點 */
const GRAB = 22
/** 自己拉的時候：移過去、拉到新的位置、停一下，各幾秒 */
const REACH = 0.7
const PULL = 1.5
const REST = 0.5
/** 有人拉過之後，過幾秒才又自己動 */
const PATIENCE = 4

/** 起點、兩個把手、終點，以及自己拉的時候各自能走多遠 */
export const START: readonly Point[] = [[56, 262], [128, 70], [262, 300], [344, 74]]

const REACHES: readonly number[] = [18, 62, 66, 22]

/** 沒有人動的時候：游標移到一個控制點上，把它拉到附近的新位置，再換下一個 */
export function createHand(points: Point[]) {
  const random = createRandom(21)
  let held = 1
  let clock = 0
  let cursor: Point = [220, 180]
  let from: Point = cursor
  let origin = points[held]
  let target: Point = [170, 110]
  const between = (a: Point, b: Point, k: number): Point => [mix(a[0], b[0], k), mix(a[1], b[1], k)]

  const next = () => {
    held = (held + 1 + random.index(3)) % 4
    from = cursor
    origin = points[held]

    const angle = random.range(0, TAU)
    const reach = REACHES[held] * random.range(0.6, 1)

    target = [START[held][0] + Math.cos(angle) * reach, START[held][1] + Math.sin(angle) * reach]
    clock = 0
  }

  return {
    held: () => (clock > REACH && clock < REACH + PULL ? held : -1),
    cursor: () => cursor,
    /** 有人拉過之後，從放手的地方重新開始 */
    restart: (at: Point) => {
      cursor = at
      next()
    },
    advance: (dt: number) => {
      clock += dt
      if (clock < REACH) {
        cursor = between(from, origin, smooth(clock / REACH))
      } else {
        points[held] = between(origin, target, smooth(clamp((clock - REACH) / PULL)))
        cursor = points[held]
        if (clock > REACH + PULL + REST) next()
      }
    },
  }
}

/** 滑鼠或手指直接拉控制點 */
export function listen(canvas: HTMLCanvasElement, points: Point[], toBoard: (event: PointerEvent) => Point, onMove: () => void) {
  const listeners = new AbortController()
  const { signal } = listeners
  let held = -1
  let released = PATIENCE
  const nearest = ([x, y]: Point) => {
    const far = points.map((point) => Math.hypot(point[0] - x, point[1] - y))
    const closest = far.indexOf(Math.min(...far))

    return far[closest] < GRAB ? closest : -1
  }

  const release = () => {
    held = -1
  }

  canvas.addEventListener('pointerdown', (event) => {
    held = nearest(toBoard(event))
    if (held >= 0) canvas.setPointerCapture(event.pointerId)
  }, { signal })
  canvas.addEventListener('pointermove', (event) => {
    const at = toBoard(event)

    canvas.style.cursor = held >= 0 ? 'grabbing' : nearest(at) >= 0 ? 'grab' : ''
    if (held < 0) return

    points[held] = [clamp(at[0], 8, BOARD.width - 8), clamp(at[1], 8, BOARD.height - 8)]
    released = 0
    onMove()
  }, { signal })
  for (const name of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(name, release, { signal })

  return {
    held: () => held,
    /** 現在是不是有人在拉，或剛放手 */
    isBusy: (dt: number) => {
      if (held < 0) released += dt

      return held >= 0 || released < PATIENCE
    },
    stop: () => listeners.abort(),
  }
}
