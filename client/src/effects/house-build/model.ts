import {
  CHIMNEY, COLUMNS, FLOOR_2, SLABS, SLABS_2, TOP_1, TOP_2, type Corner, type Side,
} from './data'
import { addDressing, addGable, addWall } from './facade'
import { CHARCOAL, FURNITURE_1, FURNITURE_2, OAK, type Color, type Piece } from './furniture'
import { addBlock, addEdges, addFace, createMesh, MATERIAL, WHITE, type Mesh, type Paint } from './mesh'
import { gablesOn, normal, ROOF } from './roof'
import { INSIDE_1, INSIDE_2, OUTER_1, OUTER_2, outerOn } from './walls'

const SIDES: readonly Side[] = ['S', 'E', 'N', 'W']
/** 屋頂多厚 */
const ROOF_THICK = 0.55
const TAN: Paint = [[0.76, 0.6, 0.39], MATERIAL.plain]
const GRAY: Color = [0.8, 0.8, 0.79]
const TRIM: Paint = [WHITE, MATERIAL.trim]
const WOOD: Paint = [OAK, MATERIAL.plain]

/** 模型分成幾塊，一塊一塊出現；S、E、N、W 是四個立面的門窗與裝飾 */
export type Part =
  | 'walls1' | 'things1' | 'walls2' | 'floor2' | 'things2' | 'roof' | 'floor' | 'slab' | 'ceiling' | Side

type Block = readonly [x0: number, y0: number, z0: number, x1: number, y1: number, z1: number]

const addAll = (mesh: Mesh, blocks: readonly Block[], paint: Paint, isBare = false) => {
  for (const [x0, y0, z0, x1, y1, z1] of blocks) addBlock(mesh, [x0, y0, z0], [x1, y1, z1], paint, { isBare })
}

const count = (length: number, make: (index: number) => Block): Block[] => Array.from({ length }, (_, i) => make(i))

function addFurniture(mesh: Mesh, groups: readonly (readonly Piece[])[], floor: number) {
  for (const [x0, y0, x1, y1, height, color, , base = 0] of groups.flat()) {
    if (!height) continue

    addBlock(mesh, [x0, y0, floor + base], [x1, y1, floor + height], [color, MATERIAL.plain], { isBare: height <= 0.5 })
  }
}

/** 樓梯：上半段往回走，中間有一個平台 */
function addStairs(mesh: Mesh) {
  addAll(mesh, count(9, (i) => [43.5, 3.4 + i * 0.95, 0, 47.6, 4.35 + i * 0.95, 0.65 + i * 0.63]), WOOD)
  addAll(mesh, count(9, (i) => [48, 11.95 - i * 0.95, 5.1 + i * 0.63, 51.8, 12.9 - i * 0.95, 6.2 + i * 0.63]), WOOD)
  addAll(mesh, [[43.5, 11.9, 5, 51.8, 12.6, 5.7]], WOOD)
}

/** 挑空旁邊的欄杆 */
function addRailing(mesh: Mesh) {
  const posts = count(18, (i) => [26.3 + i * 0.97, 22.15, FLOOR_2, 26.42 + i * 0.97, 22.27, FLOOR_2 + 3])

  addAll(mesh, posts, [CHARCOAL, MATERIAL.plain], true)
  addAll(mesh, [[26, 22.1, FLOOR_2 + 3, 43.3, 22.35, FLOOR_2 + 3.15]], WOOD)
}

/** 一片有厚度的屋頂 */
function addRoofPlane(mesh: Mesh, plane: readonly Corner[]) {
  const [x, y, z] = normal(plane[0], plane[1], plane[2])
  const under = plane.map((corner): Corner => [corner[0], corner[1], corner[2] - ROOF_THICK])

  addFace(mesh, plane, [x, y, z], [WHITE, MATERIAL.roof])
  addFace(mesh, [...under].reverse(), [-x, -y, -z], [[0.9, 0.89, 0.87], MATERIAL.trim])

  plane.forEach((corner, i) => {
    const next = (i + 1) % plane.length
    const edge = [under[i], under[next], plane[next], corner]

    addFace(mesh, edge, normal(edge[0], edge[1], edge[2]), TRIM)
  })
  addEdges(mesh, plane)
  addEdges(mesh, under)
}

function addChimney(mesh: Mesh) {
  const { x0, y0, x1, y1, top } = CHIMNEY

  addAll(mesh, [[x0, y0, 24, x1, y1, top]], [WHITE, MATERIAL.stone])
  addAll(mesh, [[x0 - 0.3, y0 - 0.3, top, x1 + 0.3, y1 + 0.3, top + 0.5]], [WHITE, MATERIAL.concrete])
  addAll(mesh, [[21.6, 30.8, top + 0.5, 22.9, 32.2, top + 1.8]], [[0.6, 0.5, 0.42], MATERIAL.concrete])
}

/** 門廊：柱子、簷下的橫樑、壁燈與長椅 */
function addPorches(front: Mesh, back: Mesh) {
  for (const [x, y] of COLUMNS) {
    const mesh = y < 0 ? front : back

    addAll(mesh, [[x - 0.85, y - 0.85, y < 0 ? 0.5 : 0.4, x + 0.85, y + 0.85, 3]], [WHITE, MATERIAL.stone])
    addAll(mesh, [[x - 1, y - 1, 3, x + 1, y + 1, 3.2], [x - 0.42, y - 0.42, 3.2, x + 0.42, y + 0.42, 8.6]], TRIM)
  }

  addAll(front, [
    [34, -5.1, 8.5, 52, -4.1, 9.7], [34, -5.1, 8.5, 34.9, 0, 9.7], [51.1, -5.1, 8.5, 52, 0, 9.7],
  ], TRIM)
  addAll(back, [[43, 52.1, 8.4, 67, 53.1, 9.5]], TRIM)
  addAll(front, [[43, 2], [67.9, -6], [85.2, -6], [98.9, -2]].map(([x, y]): Block =>
    [x - 0.2, y - 0.35, 5.2, x + 0.2, y, 6.3]), [[0.3, 0.31, 0.33], MATERIAL.frame])
  addAll(front, [
    [46, 0.2, 1.9, 50.4, 1.5, 2.1], [46, 1.45, 2.3, 50.4, 1.6, 2.6], [46, 1.45, 2.8, 50.4, 1.6, 3.1],
    [46.05, 0.3, 0.5, 46.3, 0.5, 2.7], [50.1, 0.3, 0.5, 50.35, 0.5, 2.7], [46.05, 1.4, 0.5, 46.3, 1.6, 3.2],
    [50.1, 1.4, 0.5, 50.35, 1.6, 3.2], [46.05, 0.3, 2.6, 46.3, 1.6, 2.75], [50.1, 0.3, 2.6, 50.35, 1.6, 2.75],
  ], [WHITE, MATERIAL.door], true)
}

function addSlabs(floor: Mesh, slab: Mesh) {
  for (const [x0, y0, x1, y1, z0, z1, kind] of SLABS) {
    const isGarage = x0 > 60 && y1 > 0 && y1 < 30

    if (kind === 'floor') addBlock(floor, [x0, y0, z0], [x1, y1, z1], TAN, { isBare: true })
    else addBlock(slab, [x0, y0, z0], [x1, y1, z1], [GRAY, isGarage ? MATERIAL.plain : MATERIAL.concrete])
  }
}

/** 用同一份尺寸表做出整棟房子 */
export function buildHouse() {
  const names: Part[] = [
    'walls1', 'things1', 'walls2', 'floor2', 'things2', 'roof', 'floor', 'slab', 'ceiling', ...SIDES,
  ]
  const parts = Object.fromEntries(names.map((name) => [name, createMesh()])) as Record<Part, Mesh>
  const glass = Object.fromEntries(SIDES.map((side) => [side, createMesh()])) as Record<Side, Mesh>

  for (const wall of [...OUTER_1, ...INSIDE_1]) addWall(parts.walls1, wall)
  for (const wall of [...OUTER_2, ...INSIDE_2]) addWall(parts.walls2, wall)
  addSlabs(parts.floor, parts.slab)
  addFurniture(parts.things1, FURNITURE_1, 0.15)
  addFurniture(parts.things2, FURNITURE_2, FLOOR_2)
  addStairs(parts.things1)

  for (const [x0, y0, x1, y1] of SLABS_2) {
    addAll(parts.floor2, [[x0, y0, TOP_1 + 0.1, x1, y1, FLOOR_2 - 0.1]], [WHITE, MATERIAL.plain])
    addAll(parts.floor2, [[x0, y0, FLOOR_2 - 0.1, x1, y1, FLOOR_2]], TAN, true)
  }

  addRailing(parts.things2)

  for (const side of SIDES) {
    outerOn(side).forEach((wall) => addDressing(parts[side], glass[side], wall))
    gablesOn(side).forEach((gable) => addGable(parts[side], gable))
  }

  addPorches(parts.S, parts.N)
  ROOF.forEach((plane) => addRoofPlane(parts.roof, plane))
  addChimney(parts.roof)
  addAll(parts.ceiling, [[20.4, 0.4, TOP_2 - 0.1, 66.6, 40.6, TOP_2]], [WHITE, MATERIAL.plain], true)
  addAll(parts.ceiling, [
    [0.5, 10.5, TOP_1 - 0.1, 19.6, 46.5, TOP_1], [67.4, 21.8, TOP_1 - 0.1, 85.6, 36.6, TOP_1],
    [67.5, -5.5, TOP_1 - 0.1, 85.5, 21.3, TOP_1], [86, -1.5, TOP_1 - 0.1, 99.5, 21, TOP_1],
  ], [WHITE, MATERIAL.plain], true)

  return { parts, glass }
}
