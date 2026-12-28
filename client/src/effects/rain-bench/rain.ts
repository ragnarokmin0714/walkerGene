import { TAU } from '../core/math'
import { GROUND, HAND, HEIGHT, UMBRELLA, WIDTH } from './place'
import type { Random } from '../core/random'

const COUNT = 230
const SPLASHES = 260

interface Drop {
  x: number
  y: number
  speed: number
  /** 遠近；遠的細又慢 */
  near: number
  /** 近的雨落在前面一點的地上 */
  floor: number
}

interface Splash {
  x: number
  y: number
  dx: number
  dy: number
  life: number
}

/** 雨、濺起來的水花，和從傘緣滴下來的水 */
export function createRain(random: Random) {
  const drops = Array.from({ length: COUNT }, (): Drop => {
    const near = random.next()

    return { x: random.range(-200, WIDTH + 200), y: random.range(-HEIGHT, HEIGHT), speed: 560 + near * 420, near, floor: GROUND + near * 34 }
  })
  let splashes: Splash[] = []
  let drip = 0

  const splash = (x: number, y: number, normal: number, count: number, force: number) => {
    for (let i = 0; i < count && splashes.length < SPLASHES; i++) {
      const angle = normal + random.gauss() * 0.7
      const speed = force * random.range(0.4, 1.2)

      splashes.push({ x, y, dx: Math.sin(angle) * speed, dy: -Math.cos(angle) * speed, life: random.range(0.18, 0.5) })
    }
  }

  /** 這一滴碰到傘面了嗎？碰到就從那裡往外濺 */
  const hitsUmbrella = ({ x, y }: Drop, lean: number): boolean => {
    const { reach, half, tall } = UMBRELLA
    const [dx, dy, cos, sin] = [x - HAND[0], y - HAND[1], Math.cos(-lean), Math.sin(-lean)]
    const across = (dx * cos - dy * sin) / half
    const up = (dx * sin + dy * cos + reach - tall) / tall

    if (up > 0 || across * across + up * up > 1) return false

    splash(x, y, lean + across * 1.1, 2, 110)

    return true
  }

  const step = (dt: number, wind: number, lean: number) => {
    for (const drop of drops) {
      drop.x += wind * drop.speed * 0.42 * dt
      drop.y += drop.speed * dt
      // 只有中間那一層的雨會打到傘，前面和後面的都是經過
      const isHit = drop.near > 0.3 && drop.y > 200 && hitsUmbrella(drop, lean)

      if (!isHit && drop.y < drop.floor) continue
      if (!isHit) splash(drop.x, drop.floor, 0, 2, 70)
      drop.y = random.range(-160, -10)
      drop.x = random.range(-240, WIDTH + 240) - wind * 120
    }
    drip -= dt
    if (drip < 0) {
      const side = random.pick([-1, 1, 1, -1, 0.33, -0.33])
      const { reach, half, tall } = UMBRELLA
      const [across, up] = [side * half, tall - reach]

      drip = random.range(0.05, 0.2)
      splashes.push({
        x: HAND[0] + across * Math.cos(lean) - up * Math.sin(lean), y: HAND[1] + across * Math.sin(lean) + up * Math.cos(lean) + 2,
        dx: wind * 30, dy: 20, life: 0.9,
      })
    }
    for (const item of splashes) {
      item.dy += 620 * dt
      item.x += item.dx * dt
      item.y += item.dy * dt
      item.life -= dt
    }
    splashes = splashes.filter(({ life, y }) => life > 0 && y < HEIGHT)
  }

  const paint = (ctx: CanvasRenderingContext2D, wind: number, isFront: boolean) => {
    ctx.lineCap = 'round'
    for (const [low, high, color, width] of isFront
      ? [[0.3, 0.7, 'rgba(70, 76, 84, 0.42)', 1.1], [0.7, 1, 'rgba(120, 128, 138, 0.62)', 1.7]] as const
      : [[0, 0.3, 'rgba(90, 96, 104, 0.3)', 0.8]] as const) {
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.beginPath()
      for (const { x, y, near, speed } of drops) {
        if (near < low || near >= high) continue

        const length = speed * 0.028

        ctx.moveTo(x, y)
        ctx.lineTo(x - wind * length * 0.42, y - length)
      }
      ctx.stroke()
    }
    if (!isFront) return

    for (const { x, y, life } of splashes) {
      // 黑色的地上用白的，天空前面用灰的
      ctx.fillStyle = y > GROUND ? `rgba(235, 238, 242, ${Math.min(0.9, life * 3)})` : `rgba(74, 80, 88, ${Math.min(0.8, life * 3)})`
      ctx.beginPath()
      ctx.arc(x, y, 1.25, 0, TAU)
      ctx.fill()
    }
  }

  return { step, paint, splash }
}
