import { clamp, mix, smooth, TAU } from '../core/math'

/** 四個場面各停幾秒，以及換場面要飛幾秒 */
export const STAGES = ['grid', 'rows', 'rings', 'exit'] as const
export const STAY = { grid: 2, rows: 3.2, rings: 8.5, exit: 1 } as const
export const MOVE = 1.5
export const LOOP = STAGES.reduce((sum, stage) => sum + STAY[stage] + MOVE, 0)

export type Stage = (typeof STAGES)[number]

export interface Place {
  x: number
  y: number
  /** 卡片的寬度；高度永遠是寬度的 9/16 */
  width: number
  tilt: number
  alpha: number
}

export interface Room {
  width: number
  height: number
  count: number
}

const [ROWS, OUTER] = [4, 2 / 3]

/** 一格一格排好，和網頁上的清單一樣 */
function onGrid({ width, height, count }: Room, i: number): Place {
  const columns = Math.max(3, Math.round(Math.sqrt(count * width / height * 0.62)))
  const rows = Math.ceil(count / columns)
  const [cell, tall] = [width / columns, height / rows]

  return {
    x: (i % columns + 0.5) * cell, y: (Math.floor(i / columns) + 0.5) * tall,
    width: Math.min(cell * 0.84, tall * 0.84 * 16 / 9), tilt: 0, alpha: 1,
  }
}

/** 幾排大卡片左右滑，單數排和雙數排方向相反；兩端都超出畫面 */
function onRows({ width, height, count }: Room, i: number, time: number): Place {
  const each = Math.ceil(count / ROWS)
  const row = i % ROWS
  const tall = height / ROWS
  const wide = Math.max(tall * 0.92 * 16 / 9, width * 1.32 / each)
  const drift = (time - (MOVE + STAY.rows) / 2) * width * 0.035 * (row % 2 ? -1 : 1)

  return {
    x: width / 2 + (Math.floor(i / ROWS) - (each - 1) / 2 + (row % 2 ? 0.25 : -0.25)) * wide + drift,
    y: (row + 0.5) * tall, width: wide * 0.94, tilt: 0, alpha: 1,
  }
}

/** 繞著中間轉的兩圈；愈下面愈近，也就愈大 */
function onRings({ width, height, count }: Room, i: number, time: number): Place {
  const outer = Math.round(count * OUTER)
  const isOuter = i < outer
  const turn = isOuter ? i / outer : (i - outer) / (count - outer) + 0.06
  const angle = turn * TAU - 2.2 + time * (isOuter ? 0.2 : 0.27)
  const y = Math.sin(angle)
  const size = Math.min(width * 0.125, height * 0.24)

  return {
    x: width / 2 + Math.cos(angle) * width * (isOuter ? 0.41 : 0.22),
    y: height / 2 + y * height * (isOuter ? 0.4 : 0.205),
    width: size * (isOuter ? 1 : 0.86) * (1 + y * 0.1), tilt: Math.sin(angle * 2 + i) * 0.07, alpha: 1,
  }
}

/** 最後一次排好，一排往左、一排往右滑出去 */
function onExit(room: Room, i: number): Place {
  const place = onGrid(room, i)

  return { ...place, x: place.x + (i % ROWS % 2 ? 1 : -1) * room.width * 1.2, alpha: 0 }
}

const PLACES: Readonly<Record<Stage, (room: Room, i: number, time: number) => Place>> = { grid: onGrid, rows: onRows, rings: onRings, exit: onExit }

/** 走到哪個場面、進來多久了；before 是從哪裡來的 */
export function stageAt(time: number) {
  let left = time % LOOP
  let at = 0

  while (left >= STAY[STAGES[at]] + MOVE) {
    left -= STAY[STAGES[at]] + MOVE
    at++
  }

  return { stage: STAGES[at], before: STAGES[(at + STAGES.length - 1) % STAGES.length], elapsed: left }
}

/** 第 i 張卡片現在的樣子：先飛的先到，後面的慢慢跟上 */
export function placeAt(room: Room, i: number, time: number): Place {
  const { stage, before, elapsed } = stageAt(time)
  const late = i * 7 % room.count / room.count * 0.35
  const k = smooth(clamp((elapsed / MOVE - late) / (1 - 0.35)))
  const to = PLACES[stage](room, i, elapsed)

  if (k >= 1) return to

  const from = PLACES[before](room, i, elapsed + STAY[before] + MOVE)

  return {
    x: mix(from.x, to.x, k), y: mix(from.y, to.y, k), width: mix(from.width, to.width, k),
    tilt: mix(from.tilt, to.tilt, k) + Math.sin(k * Math.PI) * 0.12 * (i % 2 ? 1 : -1), alpha: mix(from.alpha, to.alpha, k),
  }
}
