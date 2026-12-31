import { TAU } from '../core/math'
import { createPen, type Pen } from '../core/pen'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

/** 縮圖的設計稿大小 */
export const THUMB = { width: 192, height: 108 } as const

interface Look {
  /** 底色的兩端、主要的顏色與襯托的顏色 */
  colors: readonly [string, string, string, string]
  draw: (pen: Pen, random: Random, look: Look) => void
}

const { width: W, height: H } = THUMB

/** 從一點往外散開的光 */
const rays: Look['draw'] = (pen, random, { colors: [, , main] }) => {
  const [x, y] = [W * random.range(0.6, 0.8), H * 0.9]

  for (let i = 0; i < 18; i += 2) {
    const [a, b] = [i / 18 * TAU, (i + 1) / 18 * TAU]

    pen.area([[x, y], [x + Math.cos(a) * 240, y + Math.sin(a) * 240], [x + Math.cos(b) * 240, y + Math.sin(b) * 240]], `${main}55`)
  }
  pen.disc(x, y, 26, main)
}

/** 一張由點和線組成的網 */
const net: Look['draw'] = (pen, random, { colors: [, , main, light] }) => {
  const dots = Array.from({ length: 26 }, (): Point => [random.range(0, W), random.range(0, H)])

  dots.forEach((a, i) => dots.slice(i + 1).forEach((b) => {
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 44) pen.line(a, b, main, 1)
  }))
  for (const [x, y] of dots) pen.disc(x, y, random.range(1.5, 4), random.next() < 0.3 ? light : main)
}

/** 疊在一起的波浪 */
const waves: Look['draw'] = (pen, random, { colors: [, , main, light] }) => {
  const shift = random.range(0, 9)

  for (let k = 0; k < 6; k++) {
    pen.poly(Array.from({ length: 49 }, (_, i): Point => [i * 4, H * 0.55 + Math.sin(i * 0.17 + shift + k * 0.35) * (34 - k * 4)]), k % 2 ? light : main, 2.4)
  }
}

/** 一行一行的程式 */
const lines: Look['draw'] = (pen, random, { colors: [, , main, light] }) => {
  for (let row = 0; row < 9; row++) {
    let x = 14 + random.index(3) * 10

    for (let word = 0; word < 1 + random.index(4); word++) {
      const long = random.range(12, 44)

      pen.box([x, 13 + row * 9.4, long, 3.6], { fill: random.next() < 0.4 ? main : light, radius: 1.8 })
      x += long + 5
    }
  }
}

/** 粉筆畫的座標與曲線 */
const chalk: Look['draw'] = (pen, random, { colors: [, , main, light] }) => {
  const steep = random.range(0.7, 1.3)

  pen.line([26, 14], [26, 92], light, 1.6)
  pen.line([18, 84], [172, 84], light, 1.6)
  pen.poly(Array.from({ length: 30 }, (_, i): Point => [28 + i * 4.6, 82 - 62 / (1 + Math.exp((12 - i) * 0.32 * steep))]), main, 2.6)
  for (let i = 0; i < 9; i++) pen.ring(random.range(36, 164), random.range(20, 78), 2.6, light, 1.3)
}

/** 高高低低的長條 */
const bars: Look['draw'] = (pen, random, { colors: [, , main, light] }) => {
  for (let i = 0; i < 11; i++) {
    const tall = random.range(12, 74)

    pen.rect(16 + i * 15, 94 - tall, 10, tall, i % 3 === 1 ? light : main)
  }
}

/** 一圈一圈的軌道 */
const orbits: Look['draw'] = (pen, random, { colors: [, , main, light] }) => {
  const [x, y] = [W * 0.68, H * 0.5]

  for (let i = 1; i < 6; i++) {
    const angle = random.range(0, TAU)

    pen.ring(x, y, i * 13, i % 2 ? main : light, 1.6)
    pen.disc(x + Math.cos(angle) * i * 13, y + Math.sin(angle) * i * 13, 4, light)
  }
  pen.disc(x, y, 7, main)
}

/** 一塊一塊的拼布 */
const quilt: Look['draw'] = (pen, random, { colors: [, , main, light] }) => {
  for (let i = 0; i < 48; i++) {
    const [x, y] = [i % 8 * 24, Math.floor(i / 8) * 18]
    const dice = random.next()

    if (dice < 0.3) pen.rect(x, y, 24, 18, main)
    else if (dice < 0.5) pen.area([[x, y], [x + 24, y], [x, y + 18]], light)
  }
}

const LOOKS: readonly Look[] = [
  { colors: ['#fff7da', '#fffdf4', '#f6c945', '#2b2438'], draw: rays },
  { colors: ['#1a1030', '#33124a', '#e04bd0', '#ffd1f7'], draw: net },
  { colors: ['#0d5c7c', '#0a3f5c', '#5fd0ee', '#ffffff'], draw: waves },
  { colors: ['#16161f', '#22222e', '#8d7bf5', '#6b7288'], draw: lines },
  { colors: ['#2c5a4a', '#234a3d', '#ffd97a', '#dcefe6'], draw: chalk },
  { colors: ['#f7d94c', '#f3efe2', '#2b2438', '#e8842c'], draw: bars },
  { colors: ['#3f6fb5', '#5b8bd0', '#ffffff', '#1d3a6b'], draw: orbits },
  { colors: ['#7a3b1c', '#a85a26', '#f3b562', '#3d1b0c'], draw: quilt },
  { colors: ['#ffffff', '#f1f0f6', '#5a3fd8', '#c9c2ee'], draw: net },
  { colors: ['#0f1512', '#16211b', '#4cc38a', '#d7f5e6'], draw: bars },
  { colors: ['#efe7ff', '#d9cbff', '#6a3fc4', '#ffffff'], draw: waves },
  { colors: ['#5b1230', '#8c1f45', '#ff9fb8', '#ffe3ea'], draw: orbits },
]

/** 畫一張講座的縮圖：抽象的圖案、標題與片長，全部由種子決定 */
export function paintThumb(ctx: CanvasRenderingContext2D, font: string, random: Random, index: number, title?: string) {
  const look = LOOKS[index % LOOKS.length]
  const [from, to, main] = look.colors
  const pen = createPen(ctx, { font, size: 10, color: '#fff', glow: [[0.3, '88'], [0.6, '22']] })
  const back = ctx.createLinearGradient(0, 0, W, H)
  const long = `${random.index(2) ? `${1 + random.index(3)}:` : ''}${10 + random.index(50)}:${10 + random.index(50)}`

  back.addColorStop(0, from)
  back.addColorStop(1, to)
  pen.rect(0, 0, W, H, back)
  look.draw(pen, random, look)

  if (title) {
    const words = title.split('\n')
    const style = { size: 17, weight: 800, color: from }

    words.forEach((word, i) => {
      pen.rect(10, 16 + i * 22, pen.widthOf(word, style) + 12, 21, main)
      pen.text(word, 16, 32.4 + i * 22, style)
    })
  }

  const wide = pen.widthOf(long, { size: 9.5, weight: 700 }) + 9

  pen.box([W - wide - 6, H - 20, wide, 14], { fill: 'rgba(16,14,24,.86)', radius: 4 })
  pen.text(long, W - 10.5, H - 9.7, { size: 9.5, weight: 700, align: 'right' })
}
