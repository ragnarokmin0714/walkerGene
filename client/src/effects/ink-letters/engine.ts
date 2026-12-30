import { clamp, TAU, wave } from '../core/math'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { createInk } from './ink'
import { GAP, sampleLetters } from './letters'
import type { InkLettersParams } from './types'
import type { Point } from '../core/types'

/** 打散之後過幾秒開始聚回來 */
const REST = 1.5

interface Drop {
  x: number
  y: number
  dx: number
  dy: number
  size: number
  home: Point
  /** 晚幾秒出發，字才會一筆一筆長出來 */
  late: number
}

export default defineSketch<InkLettersParams>(({ ctx, initial, params, redraw }) => {
  const random = createRandom(initial.seed ?? 5)
  const listeners = new AbortController()
  const { canvas } = ctx
  const ink = createInk()
  let drops: Drop[] = []
  let laid = ''
  let time = 0
  /** 上次打散是什麼時候 */
  let burst = 0
  let pointer: Point | null = null
  let isFontReady = false

  /** 一灘墨：中間多、旁邊少，還有幾滴濺得比較遠 */
  const puddle = (width: number, height: number): Point => {
    const [angle, far] = [random.next() * TAU, random.next() < 0.12 ? random.range(1, 1.9) : Math.sqrt(random.next())]
    const reach = height * 0.3 * far * (1 + 0.35 * wave(angle * 2, 1))

    return [width * 0.5 + Math.cos(angle) * reach * 1.5, height * 0.5 + Math.sin(angle) * reach]
  }

  const lay = (width: number, height: number) => {
    const { fontFamily } = getComputedStyle(canvas)
    const { words } = params()
    const lines = width < 560 ? words : [words.join(' ')]

    drops = sampleLetters(lines, width, height, fontFamily, random).map((home) => {
      const [x, y] = puddle(width, height)

      return { x, y, dx: 0, dy: 0, size: random.range(0.92, 1.12), home, late: home[0] / width * 0.9 + random.range(0, 0.7) }
    })
    burst = time - REST + 0.6
  }

  const scatter = ([x, y]: Point, reach: number) => {
    burst = time
    for (const drop of drops) {
      const [dx, dy] = [drop.x - x, drop.y - y]
      const distance = Math.hypot(dx, dy) || 1
      const push = random.range(0.5, 1.5) * 900 * Math.exp(-distance / reach) + 40

      drop.dx += dx / distance * push + random.gauss() * 60
      drop.dy += dy / distance * push + random.gauss() * 60
    }
  }

  const move = (drop: Drop, dt: number) => {
    const isHome = time - burst > REST + drop.late
    const pull = isHome ? 46 : 0
    const drag = Math.exp(-dt * (isHome ? 8.5 : 3.2))

    drop.dx = (drop.dx + (drop.home[0] - drop.x) * pull * dt) * drag
    drop.dy = (drop.dy + (drop.home[1] - drop.y) * pull * dt) * drag
    if (pointer) {
      // 滑鼠經過時把墨撥開
      const [dx, dy] = [drop.x - pointer[0], drop.y - pointer[1]]
      const near = Math.exp(-(dx * dx + dy * dy) / 900)

      drop.dx += dx * near * dt * 190
      drop.dy += dy * near * dt * 190
    }
    drop.x += drop.dx * dt
    drop.y += drop.dy * dt
  }

  document.fonts.load(`40px ${getComputedStyle(canvas).fontFamily}`, initial.words.join('')).catch(() => []).then(() => {
    isFontReady = true
    redraw()
  })
  canvas.addEventListener('pointermove', ({ offsetX, offsetY, pointerType }) => {
    if (pointerType === 'mouse') pointer = [offsetX, offsetY]
  }, { signal: listeners.signal })
  canvas.addEventListener('pointerleave', () => {
    pointer = null
  }, { signal: listeners.signal })

  return {
    settle: 0,
    dispose: () => listeners.abort(),
    update: ({ hit, words }, previous) => {
      if (words.join(' ') !== previous.words.join(' ')) redraw()
      if (hit === previous.hit || !hit) return

      const [x, y] = hit.at ?? [0.5, 0.5]

      scatter([x * canvas.clientWidth, y * canvas.clientHeight], canvas.clientWidth * 0.22)
    },
    frame: ({ width, height, still }, dt) => {
      const key = `${width}x${height}:${params().words.join(' ')}`

      if (!isFontReady) return
      if (key !== laid) {
        laid = key
        lay(width, height)
      }
      time += dt
      if (!still) for (const drop of drops) move(drop, dt)
      ink.begin(width, height)
      for (const { x, y, dx, dy, size, home } of drops) {
        // 飛得快的墨滴縮小一點，聚起來才變回原來的大小
        const radius = GAP * 0.92 * size * (1 - clamp(Math.hypot(dx, dy) / 1600) * 0.4)

        if (still) ink.add(home[0], home[1], radius)
        else ink.add(x, y, radius)
      }
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(ink.paint(), 0, 0, width, height)
    },
  }
})
