import { ground, type Vec3 } from '../core/earth'
import { clamp } from '../core/math'
import type { Random } from '../core/random'

/** 六種點；數字是大約占幾成 */
export const KINDS = { function: 0.2, class: 0.1, method: 0.42, module: 0.05, variable: 0.1, external: 0.13 } as const
/** 五種線：呼叫、引入、繼承、定義、屬於 */
export const LINKS = ['calls', 'imports', 'extends', 'defines', 'methodOf'] as const
export const GROUPS = 24

type Kind = keyof typeof KINDS

const KIND_NAMES = Object.keys(KINDS) as Kind[]
const [FUNCTION, CLASS, METHOD, MODULE, VARIABLE, EXTERNAL] = [0, 1, 2, 3, 4, 5]

export interface Node {
  /** 球裡的位置，球的半徑是 1 */
  at: Vec3
  kind: number
  group: number
  /** 有幾條線連到它 */
  degree: number
}

export interface Link {
  from: number
  to: number
  kind: number
}

/** 球面上平均散開的方向，一群一個 */
function directionOf(index: number): Vec3 {
  const up = Math.asin(1 - 2 * (index + 0.5) / GROUPS) * 180 / Math.PI

  return ground(up, index * 137.508)
}

function pickKind(random: Random): number {
  let left = random.next()

  return Math.max(0, KIND_NAMES.findIndex((name) => (left -= KINDS[name]) < 0))
}

/** 同一群的點散在同一個方向附近，邊界互相混在一起；大多靠近球的表面 */
function placeOf(random: Random, group: number): Vec3 {
  const center = directionOf(group)
  const [x, y, z] = center.map((value) => value * 1.15 + random.gauss() * 0.5)
  const far = random.range(0.3, 1) ** (1 / 3) / Math.hypot(x, y, z)

  return [x * far, y * far, z * far]
}

/** 兩個點是什麼關係，看它們各是什麼 */
function relationOf(from: number, to: number): number {
  if (from === METHOD && to === CLASS) return 4
  if (from === CLASS && to === CLASS) return 2
  if (from === EXTERNAL || to === EXTERNAL || (from === MODULE && to === MODULE)) return 1

  return from === VARIABLE || from === MODULE || to === MODULE ? 3 : 0
}

/** 一個程式專案：每個點連到同一群裡比較早出現的一個，紅的愈紅；另外有些線跨到別群去 */
export function createCode(random: Random, count: number) {
  const members: number[][] = Array.from({ length: GROUPS }, () => [])
  const nodes: Node[] = []
  const links: Link[] = []

  const join = (from: number, to: number) => {
    links.push({ from, to, kind: relationOf(nodes[from].kind, nodes[to].kind) })
    nodes[from].degree++
    nodes[to].degree++
  }

  /** 抽幾個同伴，連到線最多的那一個 */
  const popular = (group: number, self: number): number => {
    const seen = Array.from({ length: 5 }, () => random.pick(members[group])).filter((i) => i !== self)

    return seen.reduce((best, i) => best < 0 || nodes[i].degree > nodes[best].degree ? i : best, -1)
  }

  for (let i = 0; i < count; i++) {
    const group = Math.floor(random.next() ** 1.3 * GROUPS)

    nodes.push({ at: placeOf(random, group), kind: pickKind(random), group, degree: 0 })
    members[group].push(i)

    const near = popular(group, i)

    if (near >= 0) join(i, near)
    if (random.next() > 0.4) continue

    const far = random.index(nodes.length)

    if (far !== i) join(i, far)
  }

  return { nodes, links, sizes: members.map(({ length }) => length) }
}

export type Code = ReturnType<typeof createCode>

/** 點畫多大：線愈多愈大，但不會大到蓋住別人 */
export const sizeOf = ({ degree }: Node): number => 1 + clamp(Math.sqrt(degree) - 1, 0, 6) * 0.62

const VERBS = ['load', 'parse', 'merge', 'draw', 'send', 'split', 'score', 'retry', 'find', 'pack', 'trace', 'close']
const THINGS = ['route', 'order', 'tile', 'frame', 'queue', 'cache', 'ledger', 'token', 'signal', 'path', 'batch', 'index']
const ROLES = ['Store', 'Runner', 'Reader', 'Watcher', 'Pool', 'Gate']

const capital = (word: string) => word[0].toUpperCase() + word.slice(1)

/** 照種類取一個像樣的名字：函式用底線、類別開頭大寫、變數全大寫 */
export function nameFor(random: Random, kind: number): string {
  const [verb, thing] = [random.pick(VERBS), random.pick(THINGS)]
  const type = capital(thing) + random.pick(ROLES)

  switch (kind) {
    case FUNCTION: return `${verb}_${thing}`
    case CLASS: return type
    case METHOD: return `${type}.${verb}`
    case MODULE: return `${thing}_${verb}.py`
    case VARIABLE: return `MAX_${thing}`.toUpperCase()
    default: return `${thing}-kit`
  }
}
