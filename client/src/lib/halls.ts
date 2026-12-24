/** 展區。顏色由 globals.css 的 [data-hall] 決定，順序就是標誌上四個六角形的順序 */
export const HALLS = ['works', 'early', 'data', 'lab'] as const

export type Hall = (typeof HALLS)[number]

/** 畫布讀不到 CSS 變數，所以把夜間館的展區色抄一份；測試會檢查它和 globals.css 一致 */
export const HALL_LIGHTS: Readonly<Record<Hall, string>> = {
  works: '#57bdf3',
  early: '#86cf58',
  data: '#5fd3ce',
  lab: '#ffc02e',
}

export const hallHref = (hall: Hall): `/${Hall}` => `/${hall}`

/**
 * 四個平頂六角形的中心，沿用舊標誌的蜂巢排法。
 * 單位：六角形寬 40、高 34.64。
 */
export const HEXAGONS: readonly { hall: Hall, x: number, y: number }[] = [
  { hall: 'works', x: 20, y: 17.32 },
  { hall: 'early', x: 50, y: 34.64 },
  { hall: 'data', x: 20, y: 51.96 },
  { hall: 'lab', x: 50, y: 69.28 },
]

export const HEXAGON_VIEWBOX = '0 0 70 86.6'

/** 平頂六角形的頂點；inset 往內縮，用來留出縫隙 */
export const hexagonPoints = (x: number, y: number, inset = 0): string => {
  const w = 20 - inset
  const h = w * Math.sqrt(3) / 2

  return [[-w, 0], [-w / 2, -h], [w / 2, -h], [w, 0], [w / 2, h], [-w / 2, h]]
    .map(([dx, dy]) => `${(x + dx).toFixed(2)},${(y + dy).toFixed(2)}`)
    .join(' ')
}
