import { clamp, TAU } from '../core/math'
import type { CommitGroup } from './types'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

export interface Dot {
  offset: Point
  radius: number
  isBig: boolean
  phase: number
  /** 時間軸走到哪裡的時候出現，0 到 1 */
  born: number
  /** 接在同一團的第幾點後面 */
  parent: number
  /** 這一格在畫面的哪裡 */
  x: number
  y: number
}

export interface Star {
  color: string
  name: string
  note: string
  at: Point
  /** 散得多開 */
  spread: number
  dots: readonly Dot[]
  /** 主幹以外的連線 */
  extra: readonly (readonly [number, number])[]
  x: number
  y: number
}

export interface Lens {
  x: number
  y: number
  zoom: number
}

/** 每一點算在哪一週；同一週的再往後錯開一點，才不會一起冒出來 */
export function birthdays(weekly: readonly number[]): number[] {
  return weekly.flatMap((count, week) => Array.from({ length: count }, (_, i) => (week + (i + 1) / (count + 1)) / weekly.length))
}

function createDots(random: Random, { weekly, releases }: CommitGroup, spread: number): Dot[] {
  const days = birthdays(weekly)
  /** 發布平均分在整段時間裡；第幾次提交是發布，統計裡沒有 */
  const every = releases ? days.length / releases : Infinity
  const dots: Dot[] = []

  days.forEach((born, i) => {
    const isBig = i === 0 || Math.floor(i / every) > Math.floor((i - 1) / every)
    // 大點直接接在中心，小點接在先出現的某一點後面
    const parent = isBig ? 0 : random.index(Math.min(i, Math.floor(i / 2) + 3))
    const [px, py] = i ? dots[parent].offset : [0, 0]
    const reach = i ? spread * (isBig ? 0.5 : 0.36) : 0
    const [x, y] = [px + random.gauss() * reach, py + random.gauss() * reach]
    const shrink = Math.min(1, spread * 1.75 / (Math.hypot(x, y) || 1))

    dots.push({
      offset: [x * shrink, y * shrink],
      radius: i ? isBig ? random.range(2.7, 3.7) : random.range(0.9, 2.3) : 4.6,
      isBig,
      phase: random.range(0, TAU),
      born,
      parent,
      x: 0,
      y: 0,
    })
  })

  return center(dots)
}

/** 小點是一點接一點長出去的，會偏向一邊；整團移回正中央 */
function center(dots: readonly Dot[]): Dot[] {
  const mean = (axis: 0 | 1) => dots.reduce((total, { offset }) => total + offset[axis], 0) / dots.length
  const [x, y] = [mean(0), mean(1)]

  return dots.map((dot) => ({ ...dot, offset: [dot.offset[0] - x, dot.offset[1] - y] }))
}

/** 一件作品一團；提交越多，散得越開 */
export function createStars(random: Random, groups: readonly CommitGroup[]): Star[] {
  return groups.map((group) => {
    const { name, color, at, note = '', weekly } = group
    const count = weekly.reduce((total, value) => total + value, 0)
    const spread = clamp(4.3 * Math.sqrt(count), 17, 72)

    return {
      name,
      color,
      note,
      at,
      spread,
      dots: createDots(random, group, spread),
      extra: Array.from({ length: count > 2 ? Math.round(count * 0.8) : 0 }, () => [random.index(count), random.index(count)] as const),
      x: 0,
      y: 0,
    }
  })
}

/** 畫面多大，星星就鋪多開；窄的畫面每一團也小一點 */
export interface Room {
  width: number
  height: number
  scale: number
}

/** 每一團慢慢漂、慢慢轉，每一點再輕輕晃 */
export function moveStars(stars: readonly Star[], time: number, { width, height, scale }: Room, toScreen: (x: number, y: number) => Point) {
  stars.forEach((star, i) => {
    star.x = star.at[0] * width / 2 + 9 * Math.sin(time * 0.13 + i * 2)
    star.y = star.at[1] * height / 2 + 7 * Math.cos(time * 0.11 + i * 1.7)

    const angle = 0.14 * Math.sin(time * 0.07 + i)
    const [cos, sin] = [Math.cos(angle) * scale, Math.sin(angle) * scale]

    for (const dot of star.dots) {
      const [dx, dy] = dot.offset
      const [x, y] = toScreen(
        star.x + dx * cos - dy * sin + 1.5 * Math.sin(time * 0.9 + dot.phase),
        star.y + dy * cos + dx * sin + 1.5 * Math.cos(time * 0.8 + dot.phase),
      )

      dot.x = x
      dot.y = y
    }
  })
}
