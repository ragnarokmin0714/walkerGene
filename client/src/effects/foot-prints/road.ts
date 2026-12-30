import { clamp, mix } from '../core/math'
import type { Road } from './types'
import type { Point } from '../core/types'

/** 光的一段：從一面牆到另一面牆的四邊形 */
export interface Leg {
  /** 上緣從哪裡到哪裡 */
  upper: readonly [Point, Point]
  /** 下緣從哪裡到哪裡 */
  lower: readonly [Point, Point]
}

interface RoadPlace {
  road: Road
  /** 籤頁下緣的左右兩端 */
  start: readonly [left: Point, right: Point]
  width: number
  /** 頁面多高；會繼續折的路走到這裡為止 */
  height: number
}

const NARROW = 768
/** 內容最寬大約到這裡；畫面再寬，路也不會再往下拉長 */
const WIDEST = 1440
/** 再長的頁面也不會折這麼多次；只是怕路線給錯時停不下來 */
const MOST_LEGS = 40
/** 找光什麼時候碰到東西時，一段切成幾格、一道光分成幾點 */
const [SLICES, RAYS] = [24, 10]

export const along = ([from, to]: readonly [Point, Point], t: number): Point => [mix(from[0], to[0], t), mix(from[1], to[1], t)]

export const isNarrow = (width: number) => width < NARROW

/** 照路線把光一段一段折好；座標從頁面的左上角算起 */
export function foldRoad({ road: { wall, wide, narrow, repeats }, start: [left, right], width, height }: RoadPlace): Leg[] {
  const spans = [...isNarrow(width) ? narrow : wide]
  const [last, previous] = [spans[spans.length - 1], spans[spans.length - 2] ?? [0, 0]]
  const [from, unit] = [left[1], Math.min(width, WIDEST)]

  for (let i = 1; repeats && from + spans[spans.length - 1][0] * unit < height && i < MOST_LEGS; i++) {
    spans.push([last[0] + (last[0] - previous[0]) * i, last[1] + (last[1] - previous[1]) * i])
  }

  let [upper, lower] = wall === 'left' ? [left, right] : [right, left]

  return spans.map(([top, bottom], i) => {
    const x = (wall === 'left') === (i % 2 === 0) ? 0 : width
    const leg: Leg = { upper: [upper, [x, from + top * unit]], lower: [lower, [x, from + bottom * unit]] }

    ;[upper, lower] = [leg.upper[1], leg.lower[1]]

    return leg
  })
}

/** 光走了 progress 段時，最前面在多高的地方；整數是段，小數是那一段的比例 */
export function frontOf(legs: readonly Leg[], progress: number): number {
  const i = clamp(Math.floor(progress), 0, legs.length - 1)

  return along(legs[i].upper, clamp(progress - i))[1]
}

/** 光走到第幾段才會碰到這個東西；從來不會碰到就是 Infinity */
export function meets(legs: readonly Leg[], { left, right, top, bottom }: DOMRect): number {
  for (let step = 0; step <= legs.length * SLICES; step++) {
    const i = Math.min(legs.length - 1, Math.floor(step / SLICES))
    const t = step / SLICES - i
    const front = [along(legs[i].upper, t), along(legs[i].lower, t)] as const

    for (let ray = 0; ray <= RAYS; ray++) {
      const [x, y] = along(front, ray / RAYS)

      if (x >= left && x <= right && y >= top && y <= bottom) return i + t
    }
  }

  return Infinity
}

/** 走在光正中央的路線；轉彎的地方離牆遠一點，腳印才不會走到畫面外 */
export function middleOf(legs: readonly Leg[], width: number): Point[] {
  const inset = width * 0.1
  const middles = legs.map(({ upper, lower }): Point => {
    const [x, y] = along([upper[1], lower[1]], 0.5)

    return [clamp(x, inset, width - inset), y]
  })

  return legs.length ? [along([legs[0].upper[0], legs[0].lower[0]], 0.5), ...middles] : []
}
