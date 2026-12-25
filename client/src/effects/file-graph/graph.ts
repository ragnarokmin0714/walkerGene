import { mix, TAU } from '../core/math'
import { PAPER } from '../core/paper'
import type { Random } from '../core/random'

export interface Cluster {
  color: string
  count: number
  /** 離中央多遠、散得多開 */
  home: readonly [number, number]
  spread: number
  /** 第一個節點是第幾個；它就是資料夾本身 */
  first: number
  /** 目前漂到哪裡 */
  x: number
  y: number
}

export interface Node {
  cluster: number
  offset: readonly [number, number]
  radius: number
  phase: number
  /** 長到幾成的時候出現 */
  born: number
  /** 這一格在畫面的哪裡、出現了沒 */
  x: number
  y: number
  isOn: boolean
}

/** 顏色、幾個檔案、離中央多遠、散得多開 */
const CLUSTERS = [
  [PAPER.wine, 60, 0, 0, 34],
  ['#d1268c', 330, -150, -60, 74],
  [PAPER.violet, 330, 20, 150, 82],
  [PAPER.mint, 190, 90, -150, 52],
  [PAPER.green, 46, 190, -40, 30],
  [PAPER.blue, 46, 170, 70, 30],
  [PAPER.brown, 46, 235, 22, 28],
  ['#8a8671', 69, 110, 130, 44],
] as const
/** 除了一個連一個的主幹，其他連線加在這幾團裡；檔案多的分到比較多 */
const DENSE = [1, 1, 2, 2, 3, 0]
/** 每一團最前面幾個是大檔案，直接連到資料夾 */
const LEADERS = 7

/** 半徑超過這個數字的畫成有外圈的大點 */
export const BIG = 2.5

const LINKS = 1676

function createNodes(random: Random, cluster: number, first: number, nodes: Node[], links: [number, number][]) {
  const [, count, , , spread] = CLUSTERS[cluster]
  const whole = (low: number, high: number) => Math.floor(random.range(low, high + 1))

  for (let i = 0; i < count; i++) {
    const isLeader = i < LEADERS
    const parent = isLeader ? first : first + whole(0, Math.min(i - 1, Math.floor(i * 0.5) + 2))
    const [px, py] = i ? nodes[parent].offset : [0, 0]
    const reach = i ? spread * (isLeader ? 0.42 : 0.34) : 0
    const x = px + random.gauss() * reach
    const y = py + random.gauss() * reach
    const shrink = Math.min(1, spread * 1.9 / Math.hypot(x, y))
    const leaf = () => random.range(0.8, 2.7) ** 1.05

    nodes.push({
      cluster,
      offset: shrink < 1 ? [x * shrink, y * shrink] : [x, y],
      radius: i ? isLeader ? random.range(2.6, 3.8) : leaf() : 5,
      phase: random.range(0, TAU),
      born: cluster ? random.range(0.05, 1) : random.range(0, 0.3),
      x: 0,
      y: 0,
      isOn: false,
    })
    if (i) links.push([nodes.length - 1, parent])
  }
}

/** 八團節點與它們之間的連線 */
export function createGraph(random: Random, total = LINKS) {
  const nodes: Node[] = []
  const links: [number, number][] = []
  const clusters = CLUSTERS.map(([color, count, x, y, spread], i): Cluster => {
    const first = nodes.length

    createNodes(random, i, first, nodes, links)

    return { color, count, home: [x, y], spread, first, x: 0, y: 0 }
  })

  while (links.length < total) {
    const { first, count } = clusters[random.pick(DENSE)]
    const [from, to] = [first + random.index(count), first + random.index(count)]

    if (from !== to) links.push([from, to])
  }

  return { clusters, nodes, links }
}

export type Graph = ReturnType<typeof createGraph>

/** 鏡頭：看著哪裡、放大幾倍 */
export interface Lens {
  x: number
  y: number
  zoom: number
}

/** 每一團慢慢漂、慢慢轉，每個節點再輕輕晃；grown 是長到幾成 */
export function moveGraph({ clusters, nodes }: Graph, time: number, grown: number, toScreen: (x: number, y: number) => readonly [number, number]) {
  const apart = mix(0.5, 1, grown) * 1.05
  const size = mix(0.8, 1, grown)

  clusters.forEach((cluster, i) => {
    cluster.x = cluster.home[0] * apart + 14 * Math.sin(time * 0.13 + i * 2)
    cluster.y = cluster.home[1] * apart + 12 * Math.cos(time * 0.11 + i * 1.7)
  })

  for (const node of nodes) {
    const { x, y } = clusters[node.cluster]
    const angle = 0.12 * Math.sin(time * 0.07 + node.cluster)
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
    const [dx, dy] = node.offset;

    [node.x, node.y] = toScreen(
      x + (dx * cos - dy * sin) * size + 1.6 * Math.sin(time * 0.9 + node.phase),
      y + (dy * cos + dx * sin) * size + 1.6 * Math.cos(time * 0.8 + node.phase),
    )
    node.isOn = node.born <= grown + 0.02
  }
}
