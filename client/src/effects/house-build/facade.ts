import { mix } from '../core/math'
import { addBlock, addEdges, addFace, MATERIAL, WHITE, type Mesh } from './mesh'
import { FACING, gablePoints, onGable } from './roof'
import { claddingOf, hasStone, onWall, type Opening, type Wall } from './walls'
import type { Corner, Gable } from './data'
import type { Color } from './furniture'

const FRAME: Color = [0.34, 0.36, 0.39]
const GLASS: Color = [0.62, 0.72, 0.8]
/** 窗框多寬 */
const RAIL = 0.17
/** 分格的窗上半部細線在每一扇的哪裡 */
const THIRDS = [1 / 3, 2 / 3]

/** 在一面外牆上加東西：座標是沿著牆、從外側牆面往外、離地的高度 */
type Attach = (from: Corner, to: Corner, material: number, color?: Color, isBare?: boolean) => void

interface Work {
  add: Attach
  pane: (from: number, to: number, low: number, high: number) => void
}

/** 外牆的牆體：在開口的地方斷開，朝外那一面換成外牆板 */
export function addWall(mesh: Mesh, wall: Wall) {
  const half = wall.thick / 2
  const skin = wall.isOuter ? [wall.side, MATERIAL[claddingOf(wall)]] as const : undefined
  const part = (from: number, to: number, low: number, high: number) => {
    if (to - from <= 0.01 || high - low <= 0.01) return

    addBlock(
      mesh, [...onWall(wall, from, -half), low], [...onWall(wall, to, half), high], [WHITE, MATERIAL.plain], { skin },
    )
  }
  let at = -wall.extra[0]

  for (const { start, width, low, high } of [...wall.openings].sort((a, b) => a.start - b.start)) {
    part(at, start, wall.base, wall.top)
    part(start, start + width, wall.base, Math.min(low, wall.top))
    part(start, start + width, high, wall.top)
    at = start + width
  }

  part(at, wall.length + wall.extra[1], wall.base, wall.top)
}

/** 牆腳的石材；門的兩側要讓開 */
function addStone(add: Attach, wall: Wall) {
  const doors = wall.openings.filter(({ low }) => low < 2.4).sort((a, b) => a.start - b.start)
  const part = (from: number, to: number) => {
    add([from, 0, 0], [to, 0.32, 2.6], MATERIAL.stone)
    add([from, 0, 2.6], [to, 0.45, 2.78], MATERIAL.trim)
  }
  let at = 0

  for (const { start, width } of doors) {
    part(at, start - 0.45)
    at = start + width + 0.45
  }

  part(at, wall.length)
}

function addGarageDoor(add: Attach, { start, width, low, high, units }: Opening) {
  const panel = width / units

  add([start, -0.45, low], [start + width, -0.3, high], MATERIAL.plank)

  for (let i = 1; i < 4; i++) {
    const z = mix(low, high, i / 4)

    add([start, -0.31, z - 0.05], [start + width, -0.27, z + 0.05], MATERIAL.plank, [0.8, 0.8, 0.8])
  }

  for (let i = 0; i < units; i++) {
    const [left, right] = [start + panel * i, start + panel * (i + 1)]

    add([left + 0.16, -0.31, high - 1.6], [right - 0.16, -0.25, high - 0.35], MATERIAL.frame, [0.72, 0.74, 0.76])

    for (let j = 0; j < 3; j++) {
      const z = low + 0.25 + j * 1.98

      add([left + 0.2, -0.31, z], [right - 0.2, -0.28, z + 1.5], MATERIAL.plank, [0.88, 0.88, 0.88])
    }
  }
}

/** 雙開門：下半部是實心的，上半部是玻璃 */
function addDoubleDoor({ add, pane }: Work, { start, width, low, high }: Opening) {
  const leaf = width / 2

  for (let i = 0; i < 2; i++) {
    const middle = start + leaf * (i + 0.5)

    add([start + leaf * i, -0.32, low], [start + leaf * (i + 1), -0.18, low + 3.1], MATERIAL.door)
    add([middle - 0.06, -0.3, low + 3], [middle + 0.06, -0.14, high], MATERIAL.door, WHITE, true)
  }

  pane(start, start + width, low + 3.1, high)
}

/** 窗中間的橫條，以及上半部的細分格 */
function addMullions(add: Attach, { start, width, low, high, units }: Opening) {
  const panel = width / units
  const middle = mix(low, high, 0.62)

  add([start, -0.32, middle - 0.08], [start + width, -0.12, middle + 0.08], MATERIAL.frame, FRAME)
  if (high - low <= 3.5) return

  for (let i = 0; i < units; i++) {
    for (const third of THIRDS) {
      const at = start + panel * (i + third)

      add([at - 0.045, -0.28, middle], [at + 0.045, -0.14, high], MATERIAL.frame, FRAME, true)
    }
  }
}

/** 一個開口的收邊、框、玻璃與門 */
function addOpening(work: Work, opening: Opening) {
  const { add, pane } = work
  const { start, width, low, high, kind } = opening
  const end = start + width

  add([start - 0.45, 0, low - 0.1], [start, 0.14, high], MATERIAL.trim)
  add([end, 0, low - 0.1], [end + 0.45, 0.14, high], MATERIAL.trim)
  add([start - 0.6, 0, high], [end + 0.6, 0.2, high + 0.5], MATERIAL.trim)
  if (kind === 'window') add([start - 0.55, 0, low - 0.3], [end + 0.55, 0.26, low], MATERIAL.trim)

  if (kind === 'garage') {
    addGarageDoor(add, opening)

    return
  }

  if (kind === 'door') {
    add([start, -0.35, low], [end, -0.2, high], MATERIAL.door)

    return
  }

  const isDouble = kind === 'double'
  const panels = isDouble ? 2 : opening.units
  const paint: [number, Color] = isDouble ? [MATERIAL.door, WHITE] : [MATERIAL.frame, FRAME]

  add([start, -0.34, low], [end, -0.12, low + RAIL], ...paint)
  add([start, -0.34, high - RAIL], [end, -0.12, high], ...paint)

  for (let i = 0; i <= panels; i++) {
    const at = start + width / panels * i

    add([at - (i ? RAIL * 0.6 : 0), -0.34, low], [at + (i < panels ? RAIL * 0.6 : 0), -0.1, high], ...paint)
  }

  if (isDouble) {
    addDoubleDoor(work, opening)

    return
  }

  if (kind === 'window') addMullions(add, opening)
  pane(start, end, low, high)
}

/** 裝在外牆外側的所有東西；玻璃另外放，因為要最後才畫 */
export function addDressing(mesh: Mesh, glass: Mesh, wall: Wall) {
  const half = wall.thick / 2
  const place = ([along, out, z]: Corner): Corner => [...onWall(wall, along, out + half), z]
  const add: Attach = (from, to, material, color = WHITE, isBare = false) =>
    addBlock(mesh, place(from), place(to), [color, material], { isBare })
  const pane: Work['pane'] = (from, to, low, high) => addFace(
    glass,
    [place([from, -0.22, low]), place([to, -0.22, low]), place([to, -0.22, high]), place([from, -0.22, high])],
    [...wall.out, 0],
    [GLASS, MATERIAL.glass],
  )

  if (wall.length > 5) {
    add([0, 0, wall.base], [0.5, 0.1, wall.top], MATERIAL.trim)
    add([wall.length - 0.5, 0, wall.base], [wall.length, 0.1, wall.top], MATERIAL.trim)
  }

  if (hasStone(wall)) addStone(add, wall)
  for (const opening of wall.openings) addOpening({ add, pane }, opening)
}

/** 山牆與它的通風口 */
export function addGable(mesh: Mesh, gable: Gable) {
  const [side, , , , , , cladding, hasVent] = gable
  const [x, y] = FACING[side].out
  const outline = gablePoints(gable)
  const at = (out: number): Corner[] => {
    const corners = outline.map(([along, z]): Corner => [...onGable(gable, along, out), z])

    return side === 'N' || side === 'W' ? corners.reverse() : corners
  }

  addFace(mesh, at(0), [x, y, 0], [WHITE, MATERIAL[cladding]])
  addFace(mesh, at(-0.4).reverse(), [-x, -y, 0], [WHITE, MATERIAL.plain])
  addEdges(mesh, at(0))
  if (!hasVent) return

  const [middle, top] = outline[2]
  const block = (reach: number, out: readonly [number, number], z: readonly [number, number]): [Corner, Corner] => [
    [...onGable(gable, middle - reach, out[0]), top + z[0]], [...onGable(gable, middle + reach, out[1]), top + z[1]],
  ]

  addBlock(mesh, ...block(0.85, [0, 0.12], [-4.3, -2.3]), [[0.8, 0.81, 0.82], MATERIAL.trim])

  for (let i = 0; i < 5; i++) {
    const slat = block(0.7, [0.1, 0.17], [-4.1 + i * 0.34, -3.95 + i * 0.34])

    addBlock(mesh, ...slat, [[0.55, 0.57, 0.6], MATERIAL.frame], { isBare: true })
  }
}
