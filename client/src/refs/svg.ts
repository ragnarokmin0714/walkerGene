import { find } from './kit'

const SPACE = 'http://www.w3.org/2000/svg'

/** 一個圖形：標籤名稱，其餘是屬性 */
export type Shape = { tag: 'path' | 'circle' | 'line' | 'rect' } & Record<string, string | number>

/** 把一組圖形畫進 SVG，舊的換掉 */
export function paint(selector: string, shapes: readonly Shape[]): void {
  find<SVGElement>(selector).replaceChildren(...shapes.map(({ tag, ...rest }) => {
    const element = document.createElementNS(SPACE, tag)

    for (const [name, value] of Object.entries(rest)) element.setAttribute(name, String(value))

    return element
  }))
}

/** 圓環的一段，圓心在 (60, 60)；from 和 to 是一圈的幾成 */
export function arc([from, to]: readonly [number, number], stroke: string): Shape {
  const at = (share: number) => {
    const angle = (share - 0.25) * Math.PI * 2

    return `${60 + Math.cos(angle) * 46} ${60 + Math.sin(angle) * 46}`
  }

  return { tag: 'path', d: `M${at(from)}A46 46 0 ${to - from > 0.5 ? 1 : 0} 1 ${at(to)}`, stroke, 'stroke-width': 18, fill: 'none' }
}

/** 一條走勢和它底下的淡色，排進左、上、寬、高的範圍裡 */
export function area(values: readonly number[], [left, top, width, height]: readonly [number, number, number, number], stroke: string): Shape[] {
  const [low, high] = [Math.min(...values), Math.max(...values)]
  const points = values.map((value, i) => `${(left + width * i / (values.length - 1)).toFixed(1)} ${(top + height * (1 - (value - low) / (high - low || 1))).toFixed(1)}`)

  return [
    { tag: 'path', d: `M${points.join('L')}L${left + width} ${top + height}L${left} ${top + height}Z`, fill: stroke, 'fill-opacity': 0.14 },
    { tag: 'path', d: `M${points.join('L')}`, stroke, 'stroke-width': 1.8, fill: 'none', 'stroke-linejoin': 'round' },
  ]
}
