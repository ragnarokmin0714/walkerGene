import type { Wire, WireRingParams } from '@/effects/wire-ring/types'
import { HALL_LIGHTS } from './halls'

/** 工作室平面圖的寬度；所有座標都以它為準，畫面上再等比縮放 */
export const STUDIO_WIDTH = 1200

const ROOM = { width: 290, height: 170 }
const MIN_HEIGHT = 720
const MIN_GAP = 24
/** 接線停在刻度環外緣 */
const RIM = 194
const LIVE_COLOR = HALL_LIGHTS.data
const IDLE_COLOR = '#5b7391'

interface Spot {
  x: number
  y: number
  /** 接線從房間的哪一邊出去 */
  side: 'left' | 'right' | 'top'
}

export interface StudioPlan {
  height: number
  /** 刻度環的圓心 */
  center: { x: number, y: number }
  spots: readonly (Spot & typeof ROOM)[]
}

/** 房間排在刻度環左右兩側；多出來的一間放在環的正下方 */
export function planStudio(count: number): StudioPlan {
  const rows = Math.max(1, Math.floor(count / 2))
  const height = Math.max(MIN_HEIGHT, rows * (ROOM.height + MIN_GAP) - MIN_GAP)
  const pitch = rows > 1 ? (height - ROOM.height) / (rows - 1) : 0
  const spots = Array.from({ length: count }, (_, i): Spot => {
    if (i >= rows * 2) return { x: (STUDIO_WIDTH - ROOM.width) / 2, y: height - ROOM.height, side: 'top' }

    return i < rows
      ? { x: 0, y: i * pitch, side: 'right' }
      : { x: STUDIO_WIDTH - ROOM.width, y: (i - rows) * pitch, side: 'left' }
  })
  const hasLast = count > rows * 2

  return {
    height,
    center: { x: STUDIO_WIDTH / 2, y: hasLast ? (height - ROOM.height) / 2 : height / 2 },
    spots: spots.map((spot) => ({ ...spot, ...ROOM })),
  }
}

/** 接線在房間這一端的位置，以刻度環的圓心為原點 */
function socket({ x, y, width, height, side }: StudioPlan['spots'][number], { center }: StudioPlan) {
  const [dx, dy] = side === 'top' ? [width / 2, 0] : [side === 'right' ? width : 0, height / 2]

  return [x + dx - center.x, y + dy - center.y] as const
}

const LEAVE = { left: [-1, 0], right: [1, 0], top: [0, -1] } as const

interface RoomActivity {
  weeks: readonly number[]
  live: boolean
  idle: boolean
}

/** 每間房一條線；那間最近有動工就有光點流動，太久沒動的畫成虛線 */
function wires(plan: StudioPlan, rooms: readonly RoomActivity[]): Wire[] {
  return plan.spots.map((spot, i): Wire => {
    const [x, y] = socket(spot, plan)
    const angle = Math.atan2(y, x)
    const { live, idle } = rooms[i]

    return {
      start: [x, y],
      end: [Math.cos(angle) * RIM, Math.sin(angle) * RIM],
      leave: LEAVE[spot.side],
      color: live ? LIVE_COLOR : IDLE_COLOR,
      alpha: live ? 0.9 : 0.5,
      dash: idle ? [4, 5] : undefined,
      flow: live ? 'always' : undefined,
    }
  })
}

/** 從刻度環看過去，某間房在哪個角度；正上方是 0，順時針 */
function bearing(plan: StudioPlan, index: number): number {
  const [x, y] = socket(plan.spots[index], plan)

  return (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360
}

/** 刻度環的設定：接上每間房，刻度指向最近一週最忙的那間 */
export function studioRing(plan: StudioPlan, rooms: readonly RoomActivity[]): WireRingParams {
  const newest = rooms.map(({ weeks }) => weeks[weeks.length - 1])

  return {
    wires: wires(plan, rooms),
    accent: LIVE_COLOR,
    pointer: bearing(plan, newest.indexOf(Math.max(...newest))),
    offset: [0, plan.center.y - plan.height / 2],
    designWidth: STUDIO_WIDTH,
  }
}
