import { TAU } from '../core/math'
import type { Random } from '../core/random'

const GOLDEN_ANGLE = 2.399963
/** 最多用到第 13 近的鄰居 */
const NEAREST = 13

export interface SphereNode {
  position: readonly [number, number, number]
  phase: number
  size: number
  /** 線的顏色編號 */
  tint: number
  edges: number[]
}

export interface Pulse {
  edge: number
  at: number
  speed: number
}

export interface SphereGraph {
  nodes: SphereNode[]
  /** 起點、終點、顏色編號 */
  edges: (readonly [number, number, number])[]
  pulses: Pulse[]
}

/** 以黃金角均勻鋪在球面上，再加一點雜訊；少數節點沉到球裡 */
function createNode(random: Random, index: number, count: number): SphereNode {
  const y = 1 - 2 * (index + 0.5) / count
  const r = Math.sqrt(1 - y * y)
  const angle = index * GOLDEN_ANGLE
  const raw = [
    Math.cos(angle) * r + random.gauss() * 0.045,
    y + random.gauss() * 0.045,
    Math.sin(angle) * r + random.gauss() * 0.045,
  ]
  const depth = random.next() < 0.16 ? random.range(0.55, 0.95) : 1
  const scale = depth / Math.hypot(...raw)

  return {
    position: [raw[0] * scale, raw[1] * scale, raw[2] * scale],
    phase: random.next() * TAU,
    size: random.range(0.8, 2),
    tint: pickTint(random),
    edges: [],
  }
}

function pickTint(random: Random): number {
  if (random.next() < 0.55) return 0

  return random.next() < 0.6 ? 1 : 2
}

/** 由近到遠的前幾個鄰居。只維護一小段排序過的清單，不必整批排序 */
function nearestNodes(nodes: readonly SphereNode[], index: number): number[] {
  const [x, y, z] = nodes[index].position
  const found: number[] = []
  const distances: number[] = []

  for (let j = 0; j < nodes.length; j++) {
    if (j === index) continue

    const [a, b, c] = nodes[j].position
    const distance = (x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2

    if (found.length === NEAREST && distance >= distances[NEAREST - 1]) continue

    let at = Math.min(found.length, NEAREST - 1)

    while (at > 0 && distances[at - 1] > distance) {
      distances[at] = distances[at - 1]
      found[at] = found[at - 1]
      at--
    }

    distances[at] = distance
    found[at] = j
  }

  return found
}

/** 每個節點連到幾個最近的鄰居，偶爾跳過近的、連到遠一點的 */
function connect(random: Random, nodes: readonly SphereNode[]): SphereGraph['edges'] {
  const edges: (readonly [number, number, number])[] = []
  const seen = new Set<number>()

  nodes.forEach((node, i) => {
    const near = nearestNodes(nodes, i)
    const links = random.next() < 0.12 ? 7 : 3 + random.index(2)

    for (let q = 0; q < links; q++) {
      const j = near[random.next() < 0.12 ? q + 6 : q]
      const key = Math.min(i, j) * nodes.length + Math.max(i, j)

      if (seen.has(key)) continue

      seen.add(key)
      node.edges.push(edges.length)
      nodes[j].edges.push(edges.length)
      edges.push([i, j, node.tint])
    }
  })

  return edges
}

export function createGraph(random: Random, count: number): SphereGraph {
  const nodes = Array.from({ length: count }, (_, i) => createNode(random, i, count))
  const edges = connect(random, nodes)
  const pulses = Array.from({ length: 70 }, (): Pulse => ({
    edge: random.index(edges.length),
    at: random.next(),
    speed: random.range(1.2, 3),
  }))

  return { nodes, edges, pulses }
}
