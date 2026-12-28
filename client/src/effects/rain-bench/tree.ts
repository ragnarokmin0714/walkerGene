import { COAL, ROOT } from './place'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

export interface Branch {
  parent: number
  /** 比上一枝多轉多少 */
  turn: number
  length: number
  /** 第幾層；越外面越細、越會搖 */
  level: number
  end: Point
  heading: number
}

const LEVELS = 9
/** 每一層的粗細 */
const THICKNESS = [15, 10, 6.6, 4.4, 2.9, 1.9, 1.3, 0.9, 0.7]

/** 從樹幹開始一枝分兩三枝，每一枝都短一點、歪一點 */
export function growTree(random: Random): Branch[] {
  const branches: Branch[] = []

  const grow = (parent: number, level: number, turn: number, length: number) => {
    const own = branches.push({ parent, turn, length, level, end: [0, 0], heading: 0 }) - 1

    if (level === LEVELS - 1) return

    // 一枝主要的繼續往上，另外一兩枝從旁邊岔出去；長短差很多，樹冠才不會圓得像花椰菜
    const side = random.pick([-1, 1])

    grow(own, level + 1, -side * random.range(0.02, 0.24), length * random.range(0.74, 0.92))
    grow(own, level + 1, side * random.range(0.42, 0.95), length * random.range(0.5, 0.86))
    if (level < 3) grow(own, level + 1, -side * random.range(0.5, 1), length * random.range(0.45, 0.8))
  }

  grow(-1, 0, 0.05, 96)

  return branches
}

/** 風把每一枝吹歪一點點；外面的枝條疊上裡面的，自然搖得更大 */
export function swayTree(branches: readonly Branch[], time: number, wind: number, shake: number) {
  for (const branch of branches) {
    const parent = branches[branch.parent] as Branch | undefined
    const { level, turn, length } = branch
    const flutter = Math.sin(time * (1.3 + level * 0.35) + branch.parent) * (0.004 + Math.abs(wind) * 0.012)
    const [x, y] = parent?.end ?? ROOT

    // 往外長的枝條會慢慢翹起來，向著光
    branch.heading = (parent?.heading ?? 0) * 0.93 + turn + wind * 0.018 * (level > 0 ? 1 : 0) + flutter +
      Math.sin(time * 31 + level) * shake * 0.016
    branch.end = [x + Math.sin(branch.heading) * length, y - Math.cos(branch.heading) * length]
  }
}

/** 同一層一起畫，一共只要畫九次 */
export function paintTree(ctx: CanvasRenderingContext2D, branches: readonly Branch[]) {
  ctx.strokeStyle = COAL
  ctx.lineCap = 'round'
  THICKNESS.forEach((thickness, level) => {
    ctx.lineWidth = thickness
    ctx.beginPath()
    for (const branch of branches) {
      if (branch.level !== level) continue

      const [x, y] = branches[branch.parent]?.end ?? ROOT

      ctx.moveTo(x, y)
      ctx.lineTo(branch.end[0], branch.end[1])
    }
    ctx.stroke()
  })
}
