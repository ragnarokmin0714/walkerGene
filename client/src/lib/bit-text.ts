/** 5×7 點陣字，一個數字是一列，由上往下；只收館內用到的字母 */
const GLYPHS: Readonly<Record<string, readonly number[]>> = {
  A: [0b01110, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001],
  C: [0b01110, 0b10001, 0b10000, 0b10000, 0b10000, 0b10001, 0b01110],
  E: [0b11111, 0b10000, 0b10000, 0b11110, 0b10000, 0b10000, 0b11111],
  H: [0b10001, 0b10001, 0b10001, 0b11111, 0b10001, 0b10001, 0b10001],
  R: [0b11110, 0b10001, 0b10001, 0b11110, 0b10100, 0b10010, 0b10001],
  S: [0b01111, 0b10000, 0b10000, 0b01110, 0b00001, 0b00001, 0b11110],
}
const GLYPH_WIDTH = 5
const GLYPH_HEIGHT = 7

/** 把單字排成 0 和 1：1 是筆畫，0 是背景，四周各留一格 */
export function bitRows(word: string): string[] {
  const letters = [...word].map((letter) => {
    const glyph = GLYPHS[letter]

    if (!glyph) throw new Error(`點陣字沒有「${letter}」`)

    return glyph
  })
  const rows = Array.from({ length: GLYPH_HEIGHT }, (_, y) =>
    letters.map((glyph) => glyph[y].toString(2).padStart(GLYPH_WIDTH, '0')).join('0'))
  const blank = '0'.repeat(rows[0].length)

  return [blank, ...rows, blank].map((row) => `0${row}0`)
}
