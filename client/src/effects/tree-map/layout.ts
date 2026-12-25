import type { TreeGroup } from './types'

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

export interface Tile {
  name: string
  box: Box
}

interface Sized {
  size: number
}

type Gap = readonly [across: number, down: number]

const total = (items: readonly Sized[]): number => items.reduce((sum, { size }) => sum + size, 0)

/** 這一排放前 count 個時，最扁的那一塊長邊是短邊的幾倍 */
function flattest(row: readonly Sized[], side: number, scale: number): number {
  const area = total(row) * scale

  return Math.max(...row.map(({ size }) => {
    const ratio = side * side * size * scale / (area * area)

    return Math.max(ratio, 1 / ratio)
  }))
}

/** 這一排放幾個最接近正方形：一個一個加，變得更扁就停 */
function rowLength(items: readonly Sized[], { width, height }: Box): number {
  const side = Math.min(width, height)
  const scale = width * height / total(items)
  let count = 1

  while (
    count < items.length &&
    flattest(items.slice(0, count + 1), side, scale) <= flattest(items.slice(0, count), side, scale)
  ) count++

  return count
}

/**
 * 把一塊長方形照大小分完，每一塊都盡量接近正方形（squarified treemap）。
 * 由大到小一排一排地放，每一排貼著剩下空間的短邊；gap 是塊與塊之間要空出來的距離。
 */
export function squarify<T extends Sized>(items: readonly T[], area: Box, [across, down]: Gap = [0, 0]) {
  const placed: { item: T, box: Box }[] = []
  let rest = [...items].sort((a, b) => b.size - a.size)
  let { x, y, width, height } = area

  while (rest.length) {
    const row = rest.slice(0, rowLength(rest, { x, y, width, height }))
    const isWide = width >= height
    const isLast = row.length === rest.length
    const [between, along] = isWide ? [across, down] : [down, across]
    const share = total(row) / total(rest)
    const thickness = ((isWide ? width : height) - (isLast ? 0 : between)) * share
    const length = (isWide ? height : width) - along * (row.length - 1)
    let offset = 0

    for (const item of row) {
      const side = length * item.size / total(row)

      placed.push({
        item,
        box: isWide
          ? { x, y: y + offset, width: thickness, height: side }
          : { x: x + offset, y, width: side, height: thickness },
      })
      offset += side + along
    }

    if (isWide) {
      x += thickness + between
      width -= thickness + between
    } else {
      y += thickness + between
      height -= thickness + between
    }

    rest = rest.slice(row.length)
  }

  return placed
}

/** 組與組之間的距離；上下比較寬，因為要寫組名 */
const GROUP_GAP: Gap = [3, 13]

/** 先把整塊分給每一組，再把每一組分給組裡的每一塊 */
export function layTiles(groups: readonly TreeGroup[], area: Box): { headings: Tile[], tiles: Tile[] } {
  const sized = groups.map(({ name, items }) => {
    const parts = items.map(([label, size]) => ({ name: label, size }))

    return { name, parts, size: total(parts) }
  })
  const placed = squarify(sized, area, GROUP_GAP)

  return {
    headings: placed.map(({ item, box }) => ({ name: item.name, box })),
    tiles: placed.flatMap(({ item, box }) =>
      squarify(item.parts, box).map((part) => ({ name: part.item.name, box: part.box }))),
  }
}
