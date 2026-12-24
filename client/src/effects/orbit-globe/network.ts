import { clamp, mix, TAU } from '../core/math'
import { hubPositions, icosphere, normalize, rotate, type Mat3, type Mesh, type Vec3 } from './geometry'
import type { Random } from '../core/random'

const NODES_PER_HUB = 17
const FREE_NODES = 70
const ARC_COUNT = 150

export const ARC_STEPS = 14

export interface GlobeNode {
  position: Vec3
  hub: number
  radius: number
  size: number
  ringed: boolean
  /** 大於 0 時顯示警示色，單位是秒 */
  alarm: number
  phase: number
}

export interface Arc {
  from: number
  to: number
  lift: number
  width: number
  life: number
  age: number
  pulse: number
  pulseSpeed: number
  hasPulse: boolean
}

export interface Gimbal {
  radius: number
  tilt: number
  turn: number
  angle: number
}

export interface Network {
  hubs: Vec3[]
  nodes: GlobeNode[]
  arcs: Arc[]
  gimbals: Gimbal[]
  core: Mesh
  cage: Mesh
  shell: Mesh
}

function createNodes(random: Random, hubs: readonly Vec3[]): GlobeNode[] {
  const nodes: GlobeNode[] = []

  hubs.forEach((hub, index) => {
    for (let i = 0; i < NODES_PER_HUB; i++) {
      nodes.push({
        position: normalize([
          hub[0] + random.gauss() * 0.26,
          hub[1] + random.gauss() * 0.26,
          hub[2] + random.gauss() * 0.26,
        ]),
        hub: index,
        radius: random.range(1, 1.07),
        size: random.range(2.4, 5.4),
        ringed: random.next() < 0.22,
        alarm: 0,
        phase: random.next() * TAU,
      })
    }
  })

  for (let i = 0; i < FREE_NODES; i++) {
    nodes.push({
      position: normalize([random.gauss(), random.gauss(), random.gauss()]),
      hub: random.index(hubs.length),
      radius: random.range(0.95, 1.12),
      size: random.range(1.6, 4.2),
      ringed: random.next() < 0.35,
      alarm: 0,
      phase: random.next() * TAU,
    })
  }

  return nodes
}

/** 隨機接一條弧線；六成多接在同一群裡，看起來才會成團 */
export function createArc(random: Random, nodes: readonly GlobeNode[]): Arc {
  const from = random.index(nodes.length)
  const sameHub = random.next() < 0.62
  const candidates = nodes
    .map((_, index) => index)
    .filter((index) => index !== from && (!sameHub || nodes[index].hub === nodes[from].hub))

  return {
    from,
    to: random.pick(candidates),
    lift: random.range(0.02, 0.16),
    width: random.next() < 0.14 ? 2 : 1,
    life: random.range(2, 9),
    age: random.next() * 2,
    pulse: random.next(),
    pulseSpeed: random.range(0.4, 1.1),
    hasPulse: random.next() < 0.7,
  }
}

export function createNetwork(random: Random, hubCount: number): Network {
  const core = icosphere(2)
  const cage = icosphere(1)
  const shell = icosphere(3)

  core.vertices = core.vertices.map((vertex) => {
    const bump = 1 + random.gauss() * 0.035

    return [vertex[0] * bump, vertex[1] * bump, vertex[2] * bump]
  })

  const hubs = hubPositions(hubCount)
  const nodes = createNodes(random, hubs)
  const arcs = Array.from({ length: ARC_COUNT }, () => createArc(random, nodes))
  const gimbals = [[0.6, 0.3, 0], [0.7, 1.3, 0.6], [0.8, -0.8, 1.1]]
    .map(([radius, tilt, turn]) => ({ radius, tilt, turn, angle: random.next() * TAU }))

  return { hubs, nodes, arcs, gimbals, core, cage, shell }
}

/** 把一條弧線換成旋轉後的折線點；剛接上時從起點長到終點 */
export function arcPath(arc: Arc, nodes: readonly GlobeNode[], matrix: Mat3): Vec3[] {
  const a = nodes[arc.from]
  const b = nodes[arc.to]
  const grown = clamp(arc.age / 0.5)
  const points: Vec3[] = []

  for (let i = 0; i <= ARC_STEPS; i++) {
    const t = i / ARC_STEPS * grown
    const direction = normalize([
      mix(a.position[0], b.position[0], t) + 1e-4,
      mix(a.position[1], b.position[1], t) + 1e-4,
      mix(a.position[2], b.position[2], t) + 1e-4,
    ])

    points.push(rotate(
      matrix,
      direction,
      mix(a.radius, b.radius, t) + arc.lift * Math.sin(Math.PI * t),
    ))
  }

  return points
}
