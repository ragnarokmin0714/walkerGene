import { clamp, mix, smooth } from '../core/math'
import { FLOOR_2, TOP_1, TOP_2, type Corner, type Side } from './data'
import { FACING } from './roof'
import { ELEVATION_AT, ROOF_PLAN_AT, SECOND_FLOOR_AT, SHEET, SHEETS } from './sheets'
import { feetInches } from './walls'
import type { Part } from './model'
import type { Pen } from './script'

/** 貼在空間裡的一張圖：四個角（左下、右下、右上、左上）與透明度 */
export interface Placed {
  key: string
  corners: readonly [Corner, Corner, Corner, Corner]
  alpha: number
}

/** 模型的一塊：只露出 reveal 以下的部分，整塊抬高 lift */
export interface Solid {
  part: Part
  reveal: number
  lift: number
}

/** 這個時間點的立體場景 */
export interface Scene {
  solids: Solid[]
  glass: Side[]
  ground: Placed[]
  flying: Placed[]
  /** 材質掃到哪裡、白天剩多亮、燈有多亮 */
  sweep: number
  day: number
  glow: number
  lamps: Float32Array
  /** 地上的影子有多深 */
  gloom: number
}

/** 四個立面依序從圖紙上立起來，靠到房子的四邊：開始與結束的時間 */
const RAISES: readonly (readonly [Side, number, number])[] = [
  ['S', 19.95, 20.75], ['E', 21, 21.65], ['N', 21.85, 22.5], ['W', 22.75, 23.25],
]

/** 立面圖要立起來的範圍：左、右、下、上 */
export const LIFTED: Record<Side, readonly [number, number, number, number]> = {
  S: [-3, 104, -4.6, 40], E: [-9, 58, -1, 40], N: [-4, 103, -4.6, 40], W: [-17, 50, -1, 40],
}
/** 二樓平面圖與屋頂平面圖飛起來的範圍：左、下、寬、高 */
export const SECOND_PART = [12, -5, 63, 53] as const
export const ROOF_PART = [-3, -9, 106, 59] as const

const TURN: Record<Side, number> = { S: 0, E: 90, N: 180, W: -90 }
/** 立面翻過去時在半空中多繞一點，才不會穿過房子 */
const ARC: Record<Side, number> = { S: 16, E: 16, N: 46, W: 30 }
const SECOND_MOVE = [18.2, 18.95] as const
const ROOF_DROP = [24.1, 24.9] as const
const ROOF_HEIGHT = 19
/** 立面的高度中心 */
const EYE_LEVEL = 18

/** 燈：位置與強度；小於 0 的是戶外燈，最後一個數字是第幾秒亮 */
const LAMPS = [
  [27, 7, 8, 1.7, 26.65], [59.4, 6, 8, 1.7, 26.8], [38, 14, 8.4, 1, 26.05], [31.6, 32, 15, 1.7, 26.95],
  [10, 13, 7.6, 1, 27.1], [10, 36, 8.4, 1.2, 27.2], [59, 32, 8.4, 1.3, 27.3], [26, 7, 18.6, 1, 27.42],
  [40, 7, 18.6, 0.6, 27.54], [49, 8, 18.6, 1, 27.66], [60, 7, 18.6, 1, 27.78], [48, 30, 18.6, 1, 27.9],
  [43.4, 1.4, 6, -1, 25.9], [67.9, -6.7, 6, -0.8, 26.2], [85.2, -6.7, 6, -0.8, 26.35], [98.9, -2.7, 6, -0.8, 26.5],
] as const

/** 游標在空間裡走的路線：時間、x、y、z；最後一盞一盞去點燈 */
const PEN_KEYS: readonly (readonly [number, number, number, number])[] = [
  [16, 490, -33, 0], [16.5, 300, -34, 0], [16.95, 86, -6, 0], [18.05, 86, -6, TOP_1],
  [SECOND_MOVE[0], 200, 27.4, 0], [SECOND_MOVE[1], 43, 20, FLOOR_2], [19.05, 22, 1, FLOOR_2], [19.65, 22, 1, TOP_2],
  [19.95, 44, -121, 0], [20.8, 50, -6.9, 18], [21, 196, -64, 0], [21.65, 101, 24, 18], [21.85, 44, -64, 0],
  [22.5, 50, 55, 18], [22.75, 194, -121, 0], [23.25, -1.7, 24, 18], [23.7, 392, 27, 0], [23.95, 400, 24, 0],
  [24.15, 100.9, -3.5, 29], [24.9, 100.9, -3.5, 10], [25.1, 60, 1, 6], [25.7, 38, 1, 5],
  ...[...LAMPS].sort((a, b) => a[4] - b[4]).map(([x, y, z, power, time]) =>
    [time, x, power < 0 ? y : -0.5, z] as const),
  [28.2, 27, -2.3, 5], [31, 27, -2.3, 5],
]

/** 燈都亮了，收起游標 */
export const PEN_DOWN = 28.25

/** 一段時間裡走到幾成，平滑起步與停下 */
const share = (time: number, start: number, end: number): number => smooth(clamp((time - start) / (end - start)))

/** 立面圖上的一點飛到幾成時在哪裡：先從圖紙上立起來，再轉到房子的那一側 */
function raised(side: Side, k: number, across: number, z: number): Corner {
  const { ground: [left, right] } = FACING[side]
  const middle = (left + right) / 2
  const [sheetX, sheetY] = ELEVATION_AT[side]
  const turned = smooth(clamp(k))
  const tilt = smooth(clamp(k * 1.25)) * Math.PI / 2
  const spin = TURN[side] * Math.PI / 180 * turned
  const landing: Record<Side, Corner> = {
    S: [middle, -6.9, EYE_LEVEL], N: [100 - middle, 55.2, EYE_LEVEL], E: [101, middle, EYE_LEVEL],
    W: [-1.7, 41 - middle, EYE_LEVEL],
  }
  const [toX, toY, toZ] = landing[side]
  const x = across - middle
  const y = (z - EYE_LEVEL) * Math.cos(tilt)
  const lift = Math.sin(Math.PI * turned) * ARC[side]

  return [
    mix(sheetX + middle, toX, turned) + x * Math.cos(spin) - y * Math.sin(spin),
    mix(sheetY + EYE_LEVEL, toY, turned) + x * Math.sin(spin) + y * Math.cos(spin),
    mix(0.1, toZ, turned) + (z - EYE_LEVEL) * Math.sin(tilt) + lift,
  ]
}

/** 游標在空間的哪裡，以及牆長到多高 */
export function modelPen(time: number): Omit<Pen, 'at'> & { at: Corner } {
  const raise = RAISES.find(([, start, end]) => time >= start && time < end)

  if (raise) {
    const [side, start, end] = raise
    const { ground: [left, right] } = FACING[side]

    return { at: raised(side, (time - start) / (end - start), (left + right) / 2, EYE_LEVEL), note: '' }
  }

  const index = Math.min(PEN_KEYS.length - 2, Math.max(0, PEN_KEYS.findLastIndex(([start]) => time >= start)))
  const [a, b] = [PEN_KEYS[index], PEN_KEYS[index + 1]]
  const k = share(time, a[0], b[0])
  const at: Corner = [mix(a[1], b[1], k), mix(a[2], b[2], k), mix(a[3], b[3], k)]

  if (time > 17 && time < 18.05) return { at, note: feetInches(at[2]) }

  return { at, note: time > 19.05 && time < 19.65 ? feetInches(at[2] - FLOOR_2) : '' }
}

/** 平放的長方形：左下角、寬、高、離地多高 */
const flat = (x: number, y: number, width: number, height: number, z = 0): Placed['corners'] =>
  [[x, y, z], [x + width, y, z], [x + width, y + height, z], [x, y + height, z]]

function flyingSheets(time: number): Placed[] {
  const flying: Placed[] = []

  for (const [side, start, end] of RAISES) {
    const [left, right, low, high] = LIFTED[side]
    const k = (time - start) / (end - start)
    const landed = clamp(k)
    let alpha = 0

    // 還沒輪到的先在圖紙上亮起來，貼到牆上之後淡掉
    if (time > 16 && k < 0) alpha = share(time, 17, 19) * share(time, start - 1.6, start - 1.1)
    else if (k >= 0 && k < 1.18) alpha = k < 1 ? 1 : 1 - (k - 1) / 0.18

    if (alpha <= 0) continue

    flying.push({
      key: side,
      alpha,
      corners: [
        raised(side, landed, left, low), raised(side, landed, right, low), raised(side, landed, right, high),
        raised(side, landed, left, high),
      ],
    })
  }

  if (time > 17.4 && time < 19.3) {
    const k = share(time, ...SECOND_MOVE)
    const [x, y, width, height] = SECOND_PART
    const z = mix(0.1, FLOOR_2 + 0.06, k) + 7 * Math.sin(Math.PI * k)

    flying.push({
      key: 'second',
      alpha: share(time, 17.4, 17.9) * (1 - share(time, 19.05, 19.3)),
      corners: flat(mix(SECOND_FLOOR_AT[0], 0, k) + x, mix(SECOND_FLOOR_AT[1], 0, k) + y, width, height, z),
    })
  }

  if (time > 22.6 && time < 24.2) {
    const [x, y, width, height] = ROOF_PART

    flying.push({
      key: 'roof',
      alpha: share(time, 22.6, 23.1) * (1 - share(time, 24, 24.2)),
      corners: flat(ROOF_PLAN_AT[0] + x, ROOF_PLAN_AT[1] + y, width, height, 0.1),
    })
  }

  return flying
}

/** 已經出現的部分；牆是從地面往上長的 */
function solidsAt(time: number): Solid[] {
  const first = TOP_1 * share(time, 17, 18.05)
  const second = TOP_1 + (TOP_2 - TOP_1) * share(time, 19, 19.65)
  const whole = (part: Part, lift = 0): Solid => ({ part, reveal: 99, lift })
  const solids: Solid[] = []

  if (time > 16.95) {
    solids.push(
      whole('slab'), whole('floor'), { part: 'things1', reveal: first * 1.2 + 0.01, lift: 0 },
      { part: 'walls1', reveal: first, lift: 0 },
    )
  }

  if (time >= SECOND_MOVE[1]) {
    solids.push(
      whole('floor2'), { part: 'things2', reveal: Math.max(FLOOR_2, second), lift: 0 },
      { part: 'walls2', reveal: second, lift: 0 },
    )
  }

  for (const [side, , end] of RAISES) if (time >= end) solids.push(whole(side))
  if (time >= 24) solids.push(whole('roof', ROOF_HEIGHT * (1 - share(time, ...ROOF_DROP))))
  if (time >= ROOF_DROP[1]) solids.push(whole('ceiling'))

  return solids
}

export function sceneAt(time: number): Scene {
  const solids = solidsAt(time)
  const gone = 1 - share(time, 25.1, 25.7)
  const faded = share(time, 17, 20)
  const glow = share(time, 25.9, 27.7)
  const lamps = new Float32Array(LAMPS.length * 4)

  LAMPS.forEach(([x, y, z, power, on], i) => {
    lamps.set([x, y, z, power * clamp((time - on) / 0.22)], i * 4)
  })

  return {
    solids,
    glass: RAISES.filter(([, , end]) => time >= end).map(([side]) => side),
    ground: SHEETS.map(({ number, at: [x, y] }, i) => ({
      key: number, corners: flat(x, y, SHEET.width, SHEET.height), alpha: gone * mix(1, i ? 0.2 : 0.55, faded),
    })),
    flying: flyingSheets(time),
    sweep: time < 25 ? -99 : -20 + 175 * share(time, 25, 25.95),
    day: mix(1, 0.9, glow),
    glow,
    lamps,
    gloom: solids.length ? gone : 0.001,
  }
}
