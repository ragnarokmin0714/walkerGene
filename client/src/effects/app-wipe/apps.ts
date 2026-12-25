import { clamp, mix, smooth, wave } from '../core/math'
import { PAPER } from '../core/paper'
import type { Pen } from '../core/pen'
import type { Point } from '../core/types'

export const SIZE = [320, 224] as const
/** k 是這一段演到幾成（0 到 1），time 只用來閃游標 */
export type App = (pen: Pen, k: number, time: number) => void

const LINE = '#6b6754'
const PICKED = '#d5d0b5'
const BUBBLE_EDGE = '#cfcab0'
/** 演到最後一刻時不要跳回第一個 */
const LAST = 0.9999
const swell = (k: number): number => smooth(clamp(k))
/** 把 0 到 1 分給 count 個項目，現在輪到第幾個 */
const turnOf = (k: number, count: number): number => Math.floor(Math.min(k, LAST) * count)
const check = (pen: Pen, x: number, y: number) => pen.poly([[x - 6, y - 3], [x - 4, y - 0.5], [x, y - 6.5]], PAPER.green, 1.6)

/** 對話與檔案清單 */
const chat: App = (pen, k) => {
  const bubbles = [[0, 14, 150, 24], [1, 50, 130, 24], [0, 86, 170, 32], [1, 130, 120, 24], [0, 166, 140, 32]] as const
  const files = ['config.ts', 'app/', 'components/', 'lib/', 'public/', 'package.json', 'README.md']

  bubbles.forEach(([isMine, y, width, height], i) => {
    const typed = clamp(k * 7 - i)
    const x = isMine ? 210 - width : 12

    if (!typed) return

    pen.box([x, y, width, height], { fill: isMine ? PAPER.card : '#c6d8bd', radius: 4 })
    pen.rect(x + 9, y + 9, (width - 18) * typed, 3, isMine ? '#5c5947' : '#4e7a4c')
    if (height > 25) pen.rect(x + 9, y + 18, (width - 50) * typed, 3, '#4e7a4c')
  })

  files.forEach((name, i) => {
    const y = 24 + i * 18
    const isOn = i === turnOf(k, files.length)

    if (isOn) pen.rect(224, y - 10, 90, 15, PICKED)
    pen.text(name, 229, y, { color: isOn ? PAPER.ink : PAPER.dim, weight: isOn ? 800 : 400 })
  })
}

const BARS = Array.from({ length: 10 }, (_, i) => 0.32 + 0.06 * i + 0.13 * Math.abs(wave(i * 2.3, 3)))
const CHART_KINDS = ['bar', 'line', 'area', 'pie']

/** 丟一份資料進去，長出一張圖 */
const chart: App = (pen, k, time) => {
  const { ctx } = pen
  const heads: Point[] = []

  for (let i = 0; i < 4; i++) pen.line([10, 10 + i * 38], [296, 10 + i * 38], '#dfdabf')

  BARS.forEach((value, i) => {
    const height = value * 160 * swell(k * 5 - i * 0.28)
    const x = 13 + i * 27

    pen.rect(x, 164 - height, 21, height, i === 9 || i === 5 ? PAPER.wine : '#b23a58')
    heads.push([x + 10, 164 - (0.35 + 0.24 * wave(i * 1.1 + 2)) * 160])
  })

  const at = clamp(k * 3 - 0.6) * 9
  const whole = Math.floor(at)
  const drawn = heads.slice(0, whole + 1)

  if (whole < 9) {
    const [a, b] = [heads[whole], heads[whole + 1]]

    drawn.push([mix(a[0], b[0], at - whole), mix(a[1], b[1], at - whole)])
  }

  pen.poly(drawn, PAPER.ink, 2)
  pen.disc(...drawn[drawn.length - 1], 3, PAPER.ink)
  pen.box([10, 174, 288, 19], { fill: '#efebd0', stroke: BUBBLE_EDGE })

  const typed = 'upload data.csv, chart it'.slice(0, Math.floor(k * 60))

  pen.text(typed, 18, 187, { size: 10, weight: 600 })
  ctx.font = `600 10px ${pen.font}`
  if (time % 0.8 < 0.5) pen.rect(19 + ctx.measureText(typed).width, 178, 5, 11, PAPER.wine)

  CHART_KINDS.forEach((kind, i) => {
    const isOn = i === Math.floor(k * 3.99)
    const x = 10 + i * 50

    pen.box([x, 201, 43, 14], { fill: isOn ? PAPER.wine : '#e3dec4' })
    pen.text(kind, x + 21.5, 211, { size: 8.8, color: isOn ? '#fff' : '#5c5947', align: 'center', weight: 600 })
  })
}
/** 桌面上的兩個視窗，游標自己在動 */
const desktop: App = (pen, k) => {
  const window = ([x, y, width, height]: readonly [number, number, number, number], fill: string) => {
    pen.box([x, y, width, height], { fill, stroke: '#8f8b72', radius: 4, lineWidth: 1.2 })
    for (let i = 0; i < 3; i++) pen.disc(x + 10 + i * 8, y + 9, 2, '#8f8b72')

    for (let i = 0; i < 5; i++) {
      const length = (width - 40) * (0.5 + 0.5 * Math.abs(Math.sin(i * 2.2)))

      pen.rect(x + 12, y + 26 + i * 13, length * clamp(k * 6 - i * 0.5), 4, LINE)
    }
  }
  const slid = 40 * swell(k * 2 - 0.5)
  const [x, y] = [70 + 170 * swell(k * 1.6), 150 - 70 * Math.sin(k * 5)]
  const dock = [PAPER.pink, PAPER.magenta, PAPER.wine, PAPER.mint, PAPER.blue, PAPER.violet, PAPER.green]

  window([16 + slid, 14, 160, 118], '#dfdabf')
  window([116 - slid * 0.5, 58, 176, 116], '#cfd6d2')
  dock.forEach((color, i) => pen.rect(82 + i * 18, 186, 12, 9, color))
  pen.area([[x, y], [x, y + 16], [x + 4, y + 12.5], [x + 9, y + 12]], PAPER.ink)
  pen.text('action:', 16, 212, { color: PAPER.dim })
  pen.text(['screenshot', 'mouse_move', 'click', 'type'][Math.floor(k * 3.99)], 62, 212, { weight: 800 })
}

/** 網頁上的卡片一張一張選過去，頁面往下捲 */
const browser: App = (pen, k) => {
  const scrolled = -24 * swell(k * 3 - 1.2)
  const current = Math.floor(k * 4) % 4
  const cards = [[12, 46, 178, 50], [198, 46, 96, 50], [12, 104, 134, 62], [154, 104, 140, 62], [12, 174, 282, 60]] as const

  pen.box([12, 12, 280, 20], { fill: '#e6e1c7', radius: 10 })
  pen.text('example.com/quickstarts'.slice(0, Math.floor(k * 70)), 24, 25.5, { size: 9.8, weight: 600 })
  pen.clip([12, 40, 284, 158], () => {
    cards.forEach(([x, top, width, height], i) => {
      const isOn = i === current
      const y = scrolled + top

      pen.box([x, y, width, height], {
        fill: isOn ? '#cfe3d5' : PAPER.card, stroke: isOn ? PAPER.mint : '#c2bda6', radius: 0, lineWidth: isOn ? 2 : 1,
      })

      for (let line = 0; line < Math.floor(height / 14); line++) {
        pen.rect(x + 8, y + 9 + line * 11, (width - 26) * (0.45 + 0.5 * Math.abs(Math.sin(line * 3 + x))), 3.6, PAPER.dim)
      }
    })
  })
  pen.text('tool:', 16, 213, { color: PAPER.dim })
  pen.text(['navigate', 'read_page', 'click', 'scroll'][Math.floor(k * 3.99)], 50, 213, { weight: 800 })
}

/** 一個檔案一個檔案寫過去，下面的測試一格一格變綠 */
const coding: App = (pen, k) => {
  const files = ['agent.py', 'client.py', 'progress.py', 'prompts.py', 'security.py', 'test_security.py']

  files.forEach((name, i) => {
    const y = 24 + i * 18
    const isOn = i === Math.floor(k * 5.99)

    if (isOn) pen.rect(10, y - 11, 108, 15, PICKED)
    pen.text(name, 15, y, { color: i <= k * 6 ? PAPER.ink : PAPER.faint, weight: isOn ? 800 : 400 })
    if (i < Math.floor(k * 6)) check(pen, 114, y)
  })

  for (let i = 0; i < 14; i++) {
    const written = clamp(k * 18 - i)
    const indent = i % 4 > 1 ? 12 : i % 4 ? 6 : 0
    const color = i % 5 === 3 ? PAPER.pink : i % 3 ? LINE : PAPER.blue

    if (written) pen.rect(134 + indent, 16 + i * 12, (60 + 80 * Math.abs(Math.sin(i * 1.9))) * written, 4, color)
  }

  pen.text('tests', 15, 207, { color: PAPER.dim })
  for (let i = 0; i < 24; i++) pen.rect(54 + i * 8.6, 198, 6.2, 11, i < k * 26 ? PAPER.green : PAPER.card)
  pen.text(`${Math.min(24, Math.floor(k * 26))}/24`, 304, 207, { size: 9.8, align: 'right', weight: 800 })
}

export const APPS: readonly App[] = [chat, chart, desktop, browser, coding]
