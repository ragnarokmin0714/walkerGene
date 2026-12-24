import { describe, expect, it } from 'vitest'
import type { Wire } from '@/effects/wire-ring/types'
import { planStudio, STUDIO_WIDTH, studioRing } from '@/lib/studio'

const COUNTS = Array.from({ length: 12 }, (_, i) => i + 1)
/** 刻度環連同最長的刻度，離圓心的距離 */
const DIAL = 200
const idle = { weeks: [0, 0], live: false, idle: true }
const busy = (count: number) => ({ weeks: [0, count], live: count > 0, idle: false })

describe('工作室平面圖', () => {
  it.each(COUNTS)('%d 間房都在圖內，彼此不重疊，也不壓到刻度環', (count) => {
    const { height, center, spots } = planStudio(count)

    expect(spots).toHaveLength(count)
    spots.forEach((room, i) => {
      expect(room.x).toBeGreaterThanOrEqual(0)
      expect(room.x + room.width).toBeLessThanOrEqual(STUDIO_WIDTH)
      expect(room.y).toBeGreaterThanOrEqual(0)
      expect(room.y + room.height).toBeLessThanOrEqual(height)

      const [nearX, nearY] = [
        Math.min(Math.max(center.x, room.x), room.x + room.width),
        Math.min(Math.max(center.y, room.y), room.y + room.height),
      ]

      expect(Math.hypot(nearX - center.x, nearY - center.y)).toBeGreaterThan(DIAL)

      for (const other of spots.slice(i + 1)) {
        const isApart = room.x + room.width <= other.x || other.x + other.width <= room.x ||
          room.y + room.height <= other.y || other.y + other.height <= room.y

        expect(isApart).toBe(true)
      }
    })
  })

  it('有動工的線才有光點，太久沒動的是虛線', () => {
    const { wires } = studioRing(planStudio(3), [busy(5), busy(0), idle])
    const [first, second, third] = wires as Wire[]

    expect(first.flow).toBe('always')
    expect(second.flow).toBeUndefined()
    expect(second.dash).toBeUndefined()
    expect(third.dash).toBeDefined()
  })

  it('刻度指向最忙的那間：左邊、右邊、正下方', () => {
    const plan = planStudio(3)
    const pointerFor = (index: number) =>
      studioRing(plan, [0, 1, 2].map((i) => busy(i === index ? 9 : 1))).pointer ?? 0

    expect(pointerFor(0)).toBeGreaterThan(180)
    expect(pointerFor(1)).toBeLessThan(180)
    expect(pointerFor(2)).toBeCloseTo(180)
  })
})
