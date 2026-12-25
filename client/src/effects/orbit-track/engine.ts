import { landPoints, type Vec3 } from '../core/earth'
import { clamp, mix, smooth, TAU } from '../core/math'
import { createPen } from '../core/pen'
import { createRandom } from '../core/random'
import { defineSketch } from '../core/sketch'
import { LAND } from './land'
import { coordinates, createOrbits, spin, tilt, type Orbit } from './space'
import { createTracker, type Track } from './tracker'
import type { OrbitTrackParams } from './types'
import type { Pen } from '../core/pen'
import type { Point } from '../core/types'

const DESIGN_HEIGHT = 240
const GLOBE = 60
const SEGMENTS = 84
const SPIN = 0.11
const BONE = '#d8d2b8'
const YELLOW = '#e3e27c'
const teal = (alpha: number) => `rgba(43,214,196,${alpha})`

type Place = (point: Vec3) => Point

/** 軌道的一段；只畫前半（朝向觀眾）或後半 */
function drawRing({ ctx }: Pen, place: Place, orbit: Orbit, front: boolean) {
  let drawing = false

  ctx.beginPath()

  for (let i = 0; i <= SEGMENTS; i++) {
    const point = orbit.at(i / SEGMENTS * TAU)

    if (point[2] >= 0 === front) {
      const [x, y] = place(point)

      if (drawing) ctx.lineTo(x, y)
      else ctx.moveTo(x, y)
      drawing = true
    } else {
      drawing = false
    }
  }

  ctx.strokeStyle = teal(front ? 0.88 : 0.3)
  ctx.lineWidth = front ? 1.7 : 1.1
  ctx.stroke()
}

function drawGlobe(pen: Pen, place: Place, land: readonly Vec3[], turned: number) {
  const { ctx } = pen
  const [x, y] = place([0, 0, 0])
  const shade = ctx.createRadialGradient(x - 18, y - 22, 8, x, y, GLOBE)

  shade.addColorStop(0, '#16211f')
  shade.addColorStop(1, '#070b0b')
  pen.disc(x, y, GLOBE, shade)
  pen.ring(x, y, GLOBE, 'rgba(216,210,184,.34)')

  for (const point of land) {
    const turnedPoint = tilt(spin(point, turned))

    if (turnedPoint[2] < 0.04) continue

    const [px, py] = place(turnedPoint)
    const size = mix(0.9, 2, turnedPoint[2])

    ctx.fillStyle = `rgba(216,210,184,${mix(0.22, 0.82, turnedPoint[2])})`
    ctx.fillRect(px - size / 2, py - size / 2, size, size)
  }
}

/** 骨白色的小名牌，深色字；等寬字每個字的寬度是字級的六成 */
function drawPlate({ ctx, text }: Pen, label: string, [x, y]: Point, size: number) {
  ctx.fillStyle = BONE
  ctx.fillRect(x, y, label.length * size * 0.6 + 7, size + 4)
  text(label, x + 3.5, y + size + 0.4, { size, color: '#12150f', weight: 700 })
}

/** 從衛星拉到地面的線、縮小鎖定的方框，以及目標的經緯度 */
function drawTarget(pen: Pen, place: Place, satellite: Vec3, { home, target, age }: Track) {
  const [x, y] = place(target)
  const reach = mix(26, 7, smooth(clamp(age / 0.9)))
  const [sx, sy] = place(satellite)

  pen.line([sx, sy], [x, y], 'rgba(227,226,124,.8)', 0.9)
  pen.line([0, y], [x - reach - 3, y], 'rgba(227,226,124,.24)', 0.7)
  pen.line([x, 0], [x, y - reach - 3], 'rgba(227,226,124,.24)', 0.7)

  for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const [cx, cy] = [x + dx * reach, y + dy * reach]

    pen.poly([[cx - dx * 4, cy], [cx, cy], [cx, cy - dy * 4]], YELLOW, 1.4)
  }

  pen.disc(x, y, 1.7, '#fffde6')
  if (age > 0.9) drawPlate(pen, coordinates(home), [x + reach + 5, y - 5], 6.5)
}

/** 左邊的名單：每顆衛星走到軌道的哪裡，負責鎖定的那一顆是黃色 */
function drawList(pen: Pen, names: readonly string[], phases: readonly number[], keeper: number) {
  names.forEach((name, i) => {
    const y = 26 + i * 25
    const color = i === keeper ? YELLOW : teal(0.8)

    pen.text(name.length > 13 ? `${name.slice(0, 12)}…` : name, 14, y, { size: 9, color: i === keeper ? YELLOW : BONE })
    pen.ctx.fillStyle = teal(0.18)
    pen.ctx.fillRect(14, y + 5, 74, 5)
    pen.ctx.fillStyle = color
    pen.ctx.fillRect(14, y + 5, 74 * phases[i], 5)
  })
}

export default defineSketch<OrbitTrackParams>(({ ctx, env, initial, params }) => {
  const random = createRandom(initial.seed ?? 6)
  const orbits = createOrbits(random, clamp(Math.round(initial.rings ?? 7), 3, 9))
  const land = landPoints(LAND)
  const track = createTracker(random, land)
  const pen = createPen(ctx, {
    font: env.fonts.mono, size: 8, color: BONE, glow: [[0.3, '99'], [0.6, '2c']],
  })
  let time = 0
  let turned = random.range(0, TAU)

  return {
    designWidth: (width, height) => height ? DESIGN_HEIGHT * width / height : width,
    frame: ({ width, height }, dt) => {
      const { speed = 1, names = [] } = params()
      const step = dt * speed
      // 太窄放不下名單，地球就擺在正中間
      const listed = width > 300
      const center: Point = [listed ? (width + 88) / 2 : width / 2, height / 2]
      const place: Place = ([x, y]) => [center[0] + x * GLOBE, center[1] - y * GLOBE]

      time += step
      turned += step * SPIN

      const angles = orbits.map(({ start, pace }) => start + time * pace)
      const satellites = orbits.map(({ at }, i) => at(angles[i]))
      const state = track(turned, satellites, step)

      for (const orbit of orbits) drawRing(pen, place, orbit, false)
      drawGlobe(pen, place, land, turned)
      for (const orbit of orbits) drawRing(pen, place, orbit, true)

      for (const satellite of satellites) {
        const [x, y] = place(satellite)
        const near = satellite[2] >= 0

        if (near) pen.glow(x, y, 8, '#2bd6c4', 0.8)
        pen.disc(x, y, near ? 2.2 : 1.4, near ? '#eafffb' : teal(0.55))
      }

      drawTarget(pen, place, satellites[state.keeper], state)

      if (listed) {
        const labels = orbits.map((_, i) => names[i] ?? `SAT ${String(i + 1).padStart(2, '0')}`)

        drawList(pen, labels, angles.map((angle) => angle / TAU % 1), state.keeper)
      }
    },
  }
})
