import { ground, landPoints, radians, type Vec3 } from '../core/earth'
import { clamp } from '../core/math'
import { createPen, translucent, type Pen } from '../core/pen'
import { defineSketch } from '../core/sketch'
import { COAST } from './coast'
import { LAND } from './land'
import { elevation, launch, locate, lookFrom, project, type Place, type Satellite, type View } from './orbits'
import { SHELLS, type Shell } from './shells'
import type { City, SatelliteShellParams } from './types'
import type { Point } from '../core/types'

const DESIGN_HEIGHT = 434
/** 最窄要看得到這麼寬，手機上才放得下兩側的高軌道 */
const MIN_WIDTH = 522
const RADIUS = DESIGN_HEIGHT * 0.385
/** 太陽直射南緯 10 度 */
const SUN_LATITUDE = -10
/** 衛星高過地平線幾度，城市才和它連線 */
const LINK_ABOVE = radians(32)
const WHITE = '#ffffff'

/** 地球在畫面上的位置，以及鏡頭從哪裡看 */
interface Scene {
  pen: Pen
  view: View
  x: number
  y: number
}

/** 解開海岸線的資料：起點之後都是相對位置，單位是半度 */
function decodeCoast(line: string): Vec3[] {
  const steps = line.split(' ').map(Number)
  const points: Vec3[] = []
  let longitude = 0
  let latitude = 0

  for (let i = 0; i < steps.length; i += 2) {
    longitude += steps[i]
    latitude += steps[i + 1]
    points.push(ground(latitude / 2, longitude / 2))
  }

  return points
}

/** 大氣的光、球體，以及向著太陽比較亮的那一邊 */
function drawBall({ pen, view, x, y }: Scene, hours: number) {
  const { ctx } = pen
  const halo = ctx.createRadialGradient(x, y, RADIUS * 0.92, x, y, RADIUS * 1.42)
  const sun = project(ground(SUN_LATITUDE, (12 - hours % 24) * 15), view, [0, 0, 0])
  const [sunX, sunY] = [x + sun[0] * RADIUS * 0.7, y - sun[1] * RADIUS * 0.7]
  const day = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, RADIUS * 1.5)

  halo.addColorStop(0, 'rgba(84,96,220,.34)')
  halo.addColorStop(0.35, 'rgba(60,72,180,.16)')
  halo.addColorStop(1, 'rgba(40,50,140,0)')
  day.addColorStop(0, `rgba(80,90,190,${0.1 + 0.16 * clamp(sun[2])})`)
  day.addColorStop(1, 'rgba(40,40,120,0)')
  pen.disc(x, y, RADIUS * 1.42, halo)
  pen.disc(x, y, RADIUS, '#07080f')
  pen.disc(x, y, RADIUS, day)
}

/** 海岸線與陸地的點；背面的不畫 */
function drawLand({ pen: { ctx }, view, x, y }: Scene, coast: readonly Vec3[][], land: readonly Vec3[]) {
  const seen: Place = [0, 0, 0]

  ctx.beginPath()

  for (const line of coast) {
    let drawing = false

    for (const point of line) {
      project(point, view, seen)
      if (seen[2] <= 0.02) drawing = false
      else if (drawing) ctx.lineTo(x + seen[0] * RADIUS, y - seen[1] * RADIUS)
      else {
        ctx.moveTo(x + seen[0] * RADIUS, y - seen[1] * RADIUS)
        drawing = true
      }
    }
  }

  ctx.strokeStyle = 'rgba(175,180,215,.42)'
  ctx.lineWidth = 0.7
  ctx.stroke()
  ctx.beginPath()

  for (const point of land) {
    project(point, view, seen)
    if (seen[2] > 0.05) ctx.rect(x + seen[0] * RADIUS - 0.5, y - seen[1] * RADIUS - 0.5, 1.05, 1.05)
  }

  ctx.fillStyle = 'rgba(214,218,240,.72)'
  ctx.fill()
}

interface Site {
  name: string
  home: Vec3
}

/** 導航衛星和看得見它的城市之間的線 */
function drawLinks(
  { pen, view, x, y }: Scene, { color, reach }: Shell, fleet: readonly Satellite[], sites: readonly Site[], time: number,
) {
  const place: Place = [0, 0, 0]
  const seen: Place = [0, 0, 0]
  const spot: Place = [0, 0, 0]

  for (const satellite of fleet) {
    const shrink = reach / satellite.radius

    project(locate(satellite, time, place), view, seen)
    if (seen[2] < 0 && Math.hypot(seen[0], seen[1]) * shrink < 1) continue

    for (const { home } of sites) {
      if (project(home, view, spot)[2] <= 0.02 || elevation(home, place) <= LINK_ABOVE) continue

      pen.line(
        [x + spot[0] * RADIUS, y - spot[1] * RADIUS],
        [x + seen[0] * shrink * RADIUS, y - seen[1] * shrink * RADIUS],
        translucent(color, 0.34),
        0.7,
      )
    }
  }
}

/** 一群衛星與尾巴；被地球擋住的不畫，在後面但沒被擋住的畫淡一點 */
function drawFleet({ pen, view, x, y }: Scene, shell: Shell, fleet: readonly Satellite[], time: number) {
  const { ctx } = pen
  const isBig = shell.kind !== 'swarm'
  const [size, segments] = isBig ? [2, 5] : [0.85, 1]
  const scale = shell.reach / fleet[0].radius * RADIUS
  const [front, back] = [0, 1].map(() => ({ trails: new Path2D(), heads: new Path2D() }))
  const place: Place = [0, 0, 0]
  const seen: Place = [0, 0, 0]
  let last: Point | null = null

  for (const satellite of fleet) {
    project(locate(satellite, time, place), view, seen)

    const [dx, dy] = [seen[0] * scale, seen[1] * scale]
    const isBack = seen[2] < 0

    if (isBack && dx * dx + dy * dy < RADIUS * RADIUS) continue

    const { trails, heads } = isBack ? back : front

    trails.moveTo(x + dx, y - dy)

    for (let i = 1; i <= segments; i++) {
      project(locate(satellite, time - shell.trail * i / segments, place), view, seen)
      trails.lineTo(x + seen[0] * scale, y - seen[1] * scale)
    }

    heads.rect(x + dx - size, y - dy - size, size * 2, size * 2)
    if (!isBack) last = [x + dx, y - dy]
  }

  ctx.lineWidth = isBig ? 1.3 : 0.95
  ctx.strokeStyle = translucent(shell.color, isBig ? 0.75 : 0.82)
  ctx.stroke(front.trails)
  ctx.strokeStyle = translucent(shell.color, 0.26)
  ctx.stroke(back.trails)
  ctx.fillStyle = isBig ? WHITE : shell.color
  ctx.fill(front.heads)
  ctx.fillStyle = translucent(isBig ? '#b9bcc8' : shell.color, 0.45)
  ctx.fill(back.heads)

  return last
}

/** 名字先描一圈深色的邊，疊在線條上也看得清楚 */
function drawSites({ pen, view, x, y }: Scene, sites: readonly Site[], font: string) {
  const { ctx } = pen
  const seen: Place = [0, 0, 0]

  for (const { name, home } of sites) {
    if (project(home, view, seen)[2] < 0.02) continue

    const [left, top] = [x + seen[0] * RADIUS, y - seen[1] * RADIUS]

    pen.glow(left, top, 9, WHITE, 0.5)
    pen.rect(left - 2, top - 2, 4, 4, WHITE)
    ctx.font = `700 8.8px ${font}`
    ctx.textAlign = 'left'
    ctx.lineWidth = 3
    ctx.lineJoin = 'round'
    ctx.strokeStyle = 'rgba(5,6,12,.85)'
    ctx.strokeText(name, left + 8, top + 3)
    pen.text(name, left + 8, top + 3)
  }
}

const locateCities = (cities: readonly City[]): Site[] =>
  cities.map(({ name, latitude, longitude }) => ({ name, home: ground(latitude, longitude) }))

export default defineSketch<SatelliteShellParams>(({ ctx, env, initial, params }) => {
  const pen = createPen(ctx, {
    font: env.fonts.mono, size: 8.8, color: WHITE, weight: 700, glow: [[0.18, 'b3'], [0.45, '38']],
  })
  const coast = COAST.map(decodeCoast)
  const land = landPoints(LAND)
  const fleets = SHELLS.map((shell, order) => ({ shell, fleet: launch(shell, order) }))
  let sites = locateCities(initial.cities ?? [])
  let time = 0
  let longitude = -20

  return {
    designWidth: (width, height) => height ? Math.max(MIN_WIDTH, DESIGN_HEIGHT * width / height) : width,
    update: ({ cities = [] }) => {
      sites = locateCities(cities)
    },
    frame: ({ width, height }, dt) => {
      const { speed = 110, spin = 13, tilt = 24, hour = 12, station } = params()

      time += dt * speed
      longitude = (longitude + dt * spin) % 360

      const scene: Scene = { pen, view: lookFrom(longitude, tilt), x: width / 2, y: height / 2 }

      drawBall(scene, hour + time / 3600)
      drawLand(scene, coast, land)

      for (const { shell, fleet } of fleets) {
        if (shell.kind === 'beacon') drawLinks(scene, shell, fleet, sites, time)
      }

      for (const { shell, fleet } of fleets) {
        const spot = drawFleet(scene, shell, fleet, time)

        if (shell.kind !== 'station' || !spot) continue

        pen.box([spot[0] - 5, spot[1] - 5, 10, 10], { stroke: shell.color, radius: 0, lineWidth: 1.2 })
        if (station) pen.text(station, spot[0] + 9, spot[1] + 3.5, { size: 8.6, color: shell.color })
      }

      drawSites(scene, sites, env.fonts.mono)
    },
  }
})
