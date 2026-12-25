import { TAU } from '../core/math'

export type Color = readonly [red: number, green: number, blue: number]

/** 圓的、圓角的、用虛線畫的（在視線以上的櫃子）；沒寫就是直角 */
type Shape = 'round' | 'soft' | 'dashed' | null
/** 家具的一塊：兩個對角、高度（0 表示只畫在平面圖上）、顏色、形狀、離地多高 */
export type Piece = readonly [
  x0: number, y0: number, x1: number, y1: number, height: number, color: Color, shape?: Shape, base?: number,
]

export const WALNUT: Color = [0.4, 0.24, 0.13]
export const OAK: Color = [0.62, 0.43, 0.25]
export const CHARCOAL: Color = [0.16, 0.17, 0.19]

const FABRIC: Color = [0.36, 0.39, 0.42]
const LINEN: Color = [0.86, 0.85, 0.82]
const STEEL: Color = [0.55, 0.57, 0.6]
const WHITE: Color = [0.95, 0.95, 0.95]

const seat = (x: number, y: number, size: number, color = WALNUT): Piece =>
  [x - size / 2, y - size / 2, x + size / 2, y + size / 2, 1.6, color]

const car = (x: number, y: number, [red, green, blue]: Color): Piece[] => [
  [x - 3, y - 8.6, x + 3, y + 8.6, 2.9, [red, green, blue], 'soft', 0.9],
  [x - 2.6, y - 4.6, x + 2.6, y + 5.2, 4.8, [red * 0.5, green * 0.5, blue * 0.55], 'soft', 2.9],
]

/** 圓桌旁邊的六張椅子 */
const around = (x: number, y: number): Piece[] => Array.from({ length: 6 }, (_, i): Piece => {
  const angle = i / 6 * TAU + 0.3
  const [cx, cy] = [x + Math.cos(angle) * 3.5, y + Math.sin(angle) * 3.5]

  return [cx - 0.8, cy - 0.8, cx + 0.8, cy + 0.8, 1.7, OAK, 'soft']
})

const row = (count: number, make: (index: number) => Piece): Piece[] =>
  Array.from({ length: count }, (_, i) => make(i))

/** 一樓的家具與設備，一組一組畫 */
export const FURNITURE_1: readonly (readonly Piece[])[] = [
  // 主臥室
  [
    [1.4, 33.6, 8, 40.4, 2, LINEN], [1.6, 34.2, 3.2, 36.7, 2.5, WHITE, 'soft'],
    [1.6, 37.3, 3.2, 39.8, 2.5, WHITE, 'soft'], [5, 33.6, 8, 40.4, 2.15, FABRIC],
  ],
  [[1, 31.2, 2.8, 33, 2, WALNUT], [1, 41, 2.8, 42.8, 2, WALNUT]],
  [[8, 42.8, 10.5, 45.3, 2.6, FABRIC, 'soft'], [12.2, 42.8, 14.7, 45.3, 2.6, FABRIC, 'soft']],
  [[17.8, 30.6, 19.6, 37.6, 3, WALNUT]],
  // 主浴與更衣室
  [[0.8, 20.8, 3.7, 26.2, 1.9, WHITE, 'soft']],
  [
    [5, 25.6, 12.4, 27.2, 2.9, OAK], [6.2, 25.9, 7.8, 26.9, 3, LINEN, 'round'],
    [9.6, 25.9, 11.2, 26.9, 3, LINEN, 'round'],
  ],
  [[12, 16.6, 13.6, 18.8, 1.5, LINEN, 'soft']],
  [
    [1, 10.8, 2.8, 15.6, 6, OAK, 'dashed'], [4.6, 8.6, 15.4, 9.8, 1.6, OAK, 'dashed'],
    [17.6, 10.8, 19.4, 14, 6, OAK, 'dashed'],
  ],
  // 客廳
  [[34.4, 26.6, 38, 37.2, 2.7, FABRIC, 'soft'], [34.5, 27.6, 37, 36.2, 1.7, LINEN]],
  [
    [27.7, 35, 30.2, 37.5, 2.6, FABRIC, 'soft'], [31, 35, 33.5, 37.5, 2.6, FABRIC, 'soft'],
    [27.7, 26.4, 30.2, 28.9, 2.6, FABRIC, 'soft'], [31, 26.4, 33.5, 28.9, 2.6, FABRIC, 'soft'],
  ],
  [[28.9, 29.8, 32.4, 34, 1.4, WALNUT]],
  [[20.4, 29.4, 22.5, 34.6, 10, [0.5, 0.47, 0.43]], [20.4, 30.6, 22.7, 33.4, 3.4, CHARCOAL]],
  // 早餐區與廚房
  [[45.4, 29.2, 50.2, 34, 2.5, WALNUT, 'round'], ...around(47.8, 31.6)],
  [[56.4, 26.8, 60.2, 34.8, 3, LINEN], [57.2, 29.6, 59.4, 32, 3.05, STEEL]],
  row(4, (i) => [54.5, 27.4 + i * 1.9, 55.7, 28.6 + i * 1.9, 2.3, WALNUT, 'round']),
  [[54.4, 38.6, 66.5, 40.4, 3, LINEN], [57.6, 38.9, 61, 40.1, 3.05, STEEL]],
  [
    [64.6, 30, 66.5, 38.6, 3, LINEN], [64.6, 32.6, 66.5, 35.4, 3.1, CHARCOAL],
    [63.7, 26.4, 66.5, 29.6, 6.6, STEEL],
  ],
  // 書房與玄關
  [[22.8, 6.6, 29.2, 9.4, 2.5, WALNUT], [25, 9.9, 27, 11.6, 2.8, CHARCOAL, 'soft']],
  [seat(24.6, 4.6, 1.9, FABRIC), seat(27.6, 4.6, 1.9, FABRIC)],
  [[20.7, 1.2, 21.9, 14, 7, OAK]],
  [[35.4, 4.8, 41.2, 11, 0, WALNUT], [36, 5.4, 40.6, 10.4, 0, WALNUT]],
  // 餐廳
  [
    [57.8, 3.2, 61, 11.2, 2.5, WALNUT], ...row(3, (i) => seat(56.6, 4.8 + i * 2.4, 1.5)),
    ...row(3, (i) => seat(62.2, 4.8 + i * 2.4, 1.5)), seat(59.4, 2.1, 1.5), seat(59.4, 12.4, 1.5),
  ],
  // 小浴室、儲藏、洗衣與玄關櫃
  [[44, 17.6, 45.4, 19.6, 1.5, LINEN, 'soft'], [47, 20.6, 48.4, 21.8, 2.7, LINEN, 'round']],
  [[53, 17.4, 55, 21.8, 3, LINEN], [60.2, 20.8, 66.4, 21.9, 6, OAK, 'dashed']],
  [
    [74.4, 34.3, 77, 36.8, 3.2, LINEN], [74.7, 34.6, 76.7, 36.5, 3.25, STEEL, 'round'],
    [77.4, 34.3, 80, 36.8, 3.2, LINEN], [77.7, 34.6, 79.7, 36.5, 3.25, STEEL, 'round'],
  ],
  [[67.6, 35.2, 73, 36.8, 6, OAK, 'dashed']],
  [[74, 22, 79, 23.4, 6, OAK]],
  [[80, 22, 82.4, 24.4, 5.4, STEEL], [83, 22, 85.2, 24.2, 5, LINEN, 'round']],
  // 車庫
  car(72.2, 5.6, [0.22, 0.27, 0.34]),
  car(81.2, 5.6, [0.88, 0.89, 0.9]),
  car(93.2, 8.6, [0.13, 0.14, 0.16]),
  // 冷氣室外機
  [
    [88, 28, 90.6, 30.6, 3, STEEL], [88.5, 28.5, 90.1, 30.1, 3.1, CHARCOAL, 'round'],
    [88, 23.4, 90.6, 26, 3, STEEL], [88.5, 23.9, 90.1, 25.5, 3.1, CHARCOAL, 'round'],
  ],
  // 門廊的長椅；立體的那張和房子正面一起做
  [[46, 0.2, 50.4, 1.6, 0, WALNUT], [46, 1.4, 50.4, 1.6, 0, WALNUT]],
]

export const FURNITURE_2: readonly (readonly Piece[])[] = [
  [
    [21.6, 5.6, 28, 11.8, 2, LINEN], [21.8, 6.2, 23.2, 8.4, 2.5, WHITE, 'soft'],
    [21.8, 9, 23.2, 11.2, 2.5, WHITE, 'soft'], [25, 5.6, 28, 11.8, 2.15, FABRIC],
  ],
  [[29.6, 1.4, 33.2, 3, 2.6, WALNUT]],
  [
    [58, 5.6, 64.6, 11.8, 2, LINEN], [63, 6.2, 64.4, 8.4, 2.5, WHITE, 'soft'],
    [63, 9, 64.4, 11.2, 2.5, WHITE, 'soft'], [58, 5.6, 61, 11.8, 2.15, [0.45, 0.33, 0.26]],
  ],
  [[53, 1.2, 55, 4.4, 3, WALNUT]],
  [[34.4, 4, 36.4, 11, 2.2, [0.62, 0.6, 0.56], 'soft'], [38, 5.6, 40, 9.4, 1.4, WALNUT]],
  [[59, 32.2, 65.4, 38.4, 2, LINEN], [63.8, 33, 65.2, 37.6, 2.5, WHITE, 'soft']],
  [[56, 23, 59.4, 28.6, 1.9, LINEN, 'soft'], [61, 23, 66, 24.6, 2.9, OAK]],
  [[45.4, 24.6, 52, 28.4, 2.7, [0.2, 0.34, 0.27]]],
  [[61, 15.2, 66, 16.8, 2.9, OAK]],
]
