import type { Pen } from './pen'

/** 一格一格的小人；# 是身體，o 是眼睛或亮的地方，其餘留空 */
type Sprite = readonly string[]

/** 戴斗笠、拄著手杖的行者，兩張圖輪流就會走路 */
export const WALKER: readonly [Sprite, Sprite] = [[
  '....#......',
  '...###.....',
  '..#####..#.',
  '.#######.#.',
  '..#o#o#..#.',
  '..#####.##.',
  '.#########.',
  '.######..#.',
  '..####...#.',
  '..#..#...#.',
  '.##..##..#.',
], [
  '....#......',
  '...###.....',
  '..#####..#.',
  '.#######.#.',
  '..#o#o#..#.',
  '..#####.##.',
  '.#########.',
  '.######..#.',
  '..####...#.',
  '...##....#.',
  '...###...#.',
]]

/** 頭上有天線的機器人，兩張圖輪流就會走路 */
export const ROBOT: readonly [Sprite, Sprite] = [[
  '.....o.....',
  '.....#.....',
  '..#######..',
  '.##.....##.',
  '.#.o...o.#.',
  '.##.....##.',
  '..#######..',
  '....###....',
  '.o#######o.',
  '...#...#...',
  '...##.##...',
  '...##.##...',
  '..###.###..',
], [
  '.....o.....',
  '.....#.....',
  '..#######..',
  '.##.....##.',
  '.#.o...o.#.',
  '.##.....##.',
  '..#######..',
  '....###....',
  '.o#######o.',
  '...#...#...',
  '..##...##..',
  '.##.....##.',
  '##.......##',
]]

export interface SpriteStyle {
  /** 一格多大 */
  pixel: number
  color: string
  /** 眼睛的顏色 */
  light: string
}

/** 先畫成小圖再貼上，一排幾百個也不會慢；x 是中間、y 是腳底 */
export function createSprite(sprite: Sprite, { pixel, color, light }: SpriteStyle) {
  const [columns, rows] = [sprite[0].length, sprite.length]
  /** 多畫幾倍再縮小，放大看也是銳利的方格 */
  const detail = 6
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  canvas.width = columns * detail
  canvas.height = rows * detail

  if (ctx) {
    sprite.forEach((row, y) => [...row].forEach((cell, x) => {
      if (cell !== '#' && cell !== 'o') return

      ctx.fillStyle = cell === 'o' ? light : color
      ctx.fillRect(x * detail, y * detail, detail, detail)
    }))
  }

  return (pen: Pen, x: number, y: number, alpha = 1) => {
    if (alpha <= 0) return

    const before = pen.ctx.globalAlpha

    pen.ctx.globalAlpha = before * alpha
    pen.ctx.drawImage(canvas, x - columns * pixel / 2, y - rows * pixel, columns * pixel, rows * pixel)
    pen.ctx.globalAlpha = before
  }
}
