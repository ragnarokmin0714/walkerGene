import {
  FLOOR_2, INNER, INNER_1, INNER_2, OPENINGS_1, OPENINGS_2, OUTER, OUTLINE_1, OUTLINE_2, TOP_1, TOP_2,
  type Cladding, type InnerWall, type OpeningKind, type Side, type Spot,
} from './data'

export interface Opening {
  start: number
  width: number
  low: number
  high: number
  kind: OpeningKind
  /** 分成幾扇 */
  units: number
  tag: string
  /** 鉸鏈在遠的那一端 */
  far: boolean
  /** 往牆的哪一側開 */
  swing: number
}

/** 一面牆；外牆和室內牆用同一種寫法 */
export interface Wall {
  from: Spot
  along: Spot
  /** 往外的方向；室內牆是左手邊 */
  out: Spot
  length: number
  thick: number
  isOuter: boolean
  side: Side
  base: number
  top: number
  /** 轉角往內凹時，兩端要多長一點才接得起來 */
  extra: readonly [number, number]
  openings: readonly Opening[]
}

const sideOf = ([x, y]: Spot): Side => {
  if (y < -0.5) return 'S'

  if (y > 0.5) return 'N'

  return x > 0.5 ? 'E' : 'W'
}

/** 多邊形每一邊都往內縮 */
export function inset(outline: readonly Spot[], distance: number): Spot[] {
  const outward = (from: Spot, to: Spot): Spot => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1])

    return [(to[1] - from[1]) / length, -(to[0] - from[0]) / length]
  }

  return outline.map((corner, i) => {
    const before = outward(outline[(i + outline.length - 1) % outline.length], corner)
    const after = outward(corner, outline[(i + 1) % outline.length])

    return [corner[0] - (before[0] + after[0]) * distance, corner[1] - (before[1] + after[1]) * distance]
  })
}

function outerWalls(outline: readonly Spot[], openings: typeof OPENINGS_1, [floor, base, top]: readonly number[]): Wall[] {
  const count = outline.length
  /** 小於 0 是往內凹的轉角 */
  const turn = (i: number) => {
    const [a, b, c] = [outline[(i + count - 1) % count], outline[i % count], outline[(i + 1) % count]]

    return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])
  }

  return outline.map((from, i) => {
    const to = outline[(i + 1) % count]
    const length = Math.hypot(to[0] - from[0], to[1] - from[1])
    const along: Spot = [(to[0] - from[0]) / length, (to[1] - from[1]) / length]
    const out: Spot = [along[1], -along[0]]

    return {
      from, along, out, length, base, top,
      thick: OUTER,
      isOuter: true,
      side: sideOf(out),
      extra: [turn(i) < 0 ? OUTER : 0, turn(i + 1) < 0 ? OUTER : 0],
      openings: openings.filter(([edge]) => edge === i).map(([, start, width, low, high, kind, units, tag]) => ({
        start, width, low: floor + low, high: floor + high, kind, units, tag, far: false, swing: -1,
      })),
    }
  })
}

const innerWalls = (walls: readonly InnerWall[], base: number, top: number): Wall[] =>
  walls.map(([x1, y1, x2, y2, ...openings]) => {
    const length = Math.hypot(x2 - x1, y2 - y1)
    const along: Spot = [(x2 - x1) / length, (y2 - y1) / length]

    return {
      from: [x1, y1], along, out: [-along[1], along[0]], length, base, top,
      thick: INNER,
      isOuter: false,
      side: 'S',
      extra: [0, 0],
      openings: openings.map(([start, width, kind, tag = '', far = 0, swing = 1]) => ({
        start, width, low: base, high: base + (kind === 'gap' ? 8.4 : 7), kind, units: 0, tag, far: far === 1, swing,
      })),
    }
  })

export const OUTER_1 = outerWalls(OUTLINE_1, OPENINGS_1, [0, 0, TOP_1])
export const OUTER_2 = outerWalls(OUTLINE_2, OPENINGS_2, [FLOOR_2, TOP_1, TOP_2])
export const INSIDE_1 = innerWalls(INNER_1, 0, TOP_1)
export const INSIDE_2 = innerWalls(INNER_2, FLOOR_2, TOP_2)

export const outerOn = (side: Side): Wall[] => [...OUTER_1, ...OUTER_2].filter((wall) => wall.side === side)

/** 牆上的一點：沿著牆走 along，從牆的中心線往外 out */
export function onWall(wall: Wall, along: number, out: number): Spot {
  const shift = wall.isOuter ? out - wall.thick / 2 : out

  return [
    wall.from[0] + wall.along[0] * along + wall.out[0] * shift,
    wall.from[1] + wall.along[1] * along + wall.out[1] * shift,
  ]
}

/** 正面的大牆用直條板，其他都是橫條板 */
export const claddingOf = ({ side, from, base, length }: Wall): Cladding =>
  side === 'S' && from[1] === 0 && (base > 5 || length > 8) ? 'batten' : 'lap'

/** 正面一樓的牆腳貼石材 */
export const hasStone = ({ side, from, base, length }: Wall): boolean =>
  side === 'S' && base < 5 && length > 7 && from[1] !== 2

/** 換成英尺英寸，取到八分之一英寸：19'-7 1/8" */
export function feetInches(value: number): string {
  const eighths = Math.round(Math.abs(value) * 96)
  const feet = Math.floor(eighths / 96)
  const inches = Math.floor(eighths % 96 / 8)
  let part = eighths % 8
  let whole = 8

  while (part && part % 2 === 0) {
    part /= 2
    whole /= 2
  }

  return `${value < 0 ? '-' : ''}${feet}'-${inches}${part ? ` ${part}/${whole}` : ''}"`
}
