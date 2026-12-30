import { clamp, ease } from '../core/math'
import { createPaperPen, PAPER } from '../core/paper'
import { translucent, type Pen } from '../core/pen'
import { createRandom, type Random } from '../core/random'
import { defineSketch } from '../core/sketch'
import { fill } from '../core/text'
import type { ResumeBarsParams } from './types'

const DESIGN = [300, 372] as const
const [WIDTH] = DESIGN
const PIECES = 40
const COLUMNS = 20
const CELL = { width: WIDTH / COLUMNS, height: 14 }
const COLORS = [PAPER.mint, PAPER.blue, PAPER.violet, PAPER.magenta]
const ROW = { y: 92, height: 71 }
/** 連線多久斷一次、斷多久、接回來的提示留多久 */
const ONLINE = [3.4, 5.2] as const
const OFFLINE = 2
const NOTICE = 1.6
/** 全部抓完之後停幾秒再換一批 */
const REST = 2.6
/** 上面那條連線的波形，每一點隔幾像素 */
const WAVE = 3

interface File {
  /** 抓到第幾段，可以有小數 */
  got: number
  pace: number
  /** 斷過線的地方 */
  scars: number[]
}

const createFiles = (random: Random): File[] => COLORS.map((_, i) => ({
  got: 0, pace: random.range(2.6, 5.4) * (i === 1 ? 1.25 : 1), scars: [],
}))

/** 連線時好時壞；斷線的時候每一支都停在原來的地方 */
function createNetwork(random: Random) {
  let isOnline = true
  let left: number = ONLINE[0]
  let sinceBack = Infinity
  let strength = 1

  return {
    isOnline: () => isOnline,
    strength: () => strength,
    isBack: () => isOnline && sinceBack < NOTICE,
    advance: (dt: number, onDrop: () => void) => {
      left -= dt
      sinceBack += dt
      strength = ease(strength, Number(isOnline), dt, 0.12)
      if (left > 0) return

      isOnline = !isOnline
      left = isOnline ? random.range(...ONLINE) : OFFLINE
      if (isOnline) sinceBack = 0
      else onDrop()
    },
  }
}

/** 上面的連線狀態：連著的時候有起伏，斷了就是一條平線 */
function drawNetwork(pen: Pen, { isOnline, strength }: { isOnline: boolean, strength: number }, time: number, label: string) {
  const color = isOnline ? PAPER.green : PAPER.wine
  const beat = (x: number) => Math.exp(-((((x * 0.013 - time * 1.3) % 1 + 1) % 1 * 9 - 4.5) ** 2) * 2.4)

  pen.box([0.5, 0.5, WIDTH - 1, 72], { fill: translucent(color, 0.07), stroke: translucent(color, 0.5) })
  pen.disc(14, 17, 4, color)
  pen.text(label, 25, 21, { size: 11, color, weight: 800 })
  pen.poly(
    Array.from({ length: Math.floor((WIDTH - 20) / WAVE) + 1 }, (_, i) => {
      const x = 10 + i * WAVE

      return [x, 52 - strength * (beat(x) * 24 - beat(x + 9) * 9 + Math.sin(x * 0.4 + time * 9) * 1.2)] as const
    }),
    color,
    1.8,
  )
}

interface RowLook {
  color: string
  name: string
  y: number
  note: string
  isStopped: boolean
  time: number
}

/** 一支影片：兩排小格子，一格是一段；停過的地方留一道刻痕 */
function drawFile(pen: Pen, { got, scars }: File, { color, name, y, note, isStopped, time }: RowLook) {
  const isDone = got >= PIECES
  const head = Math.floor(got)

  pen.text(name, 0, y + 10, { size: 10.5, weight: 700 })
  pen.text(isDone ? `✓ ${note}` : note || `${head} / ${PIECES}`, WIDTH, y + 10, {
    size: 10, align: 'right', color: isDone ? PAPER.green : note ? '#8f1874' : PAPER.dim, weight: isDone || note ? 800 : 500,
  })
  if (isDone) {
    pen.box([0, y + 17, WIDTH - 1, CELL.height * 2 + 2], { fill: color, radius: 2 })

    return
  }

  for (let i = 0; i < PIECES; i++) {
    const [x, top] = [i % COLUMNS * CELL.width, y + 17 + Math.floor(i / COLUMNS) * (CELL.height + 2)]
    const isHead = i === head
    const share = clamp(got - i)

    pen.rect(x, top, CELL.width - 1.5, CELL.height, PAPER.card)
    if (share > 0) pen.rect(x, top, (CELL.width - 1.5) * share, CELL.height, isHead ? translucent(color, 0.65) : color)
    if (isHead && isStopped && time % 0.7 < 0.4) pen.box([x - 1, top - 1, CELL.width + 0.5, CELL.height + 2], { stroke: PAPER.wine, radius: 0, lineWidth: 2 })
  }

  for (const scar of scars) {
    const [x, top] = [scar % COLUMNS * CELL.width, y + 17 + Math.floor(scar / COLUMNS) * (CELL.height + 2)]

    pen.rect(x + CELL.width / 2 - 1.5, top + 2, 1.6, CELL.height - 4, 'rgba(23,20,15,.6)')
  }
}

export default defineSketch<ResumeBarsParams>(({ ctx, env, initial, params }) => {
  const pen = createPaperPen(ctx, env.fonts)
  const random = createRandom(initial.seed ?? 12)
  const network = createNetwork(random)
  let files = createFiles(random)
  let time = 0
  let rest = 0

  const mark = () => {
    for (const { got, scars } of files) if (got > 0 && got < PIECES) scars.push(Math.floor(got))
  }

  const advance = (dt: number) => {
    network.advance(dt, mark)
    if (network.isOnline()) for (const file of files) file.got = Math.min(PIECES, file.got + file.pace * dt)
    if (files.some(({ got }) => got < PIECES)) return

    rest += dt
    if (rest < REST) return

    rest = 0
    files = createFiles(random)
  }

  return {
    design: DESIGN,
    settle: 6.4,
    frame: (_, dt) => {
      const { speed = 1, names = [], labels: { online = '', offline = '', resume = '', done = '' } = {} } = params()
      const isOnline = network.isOnline()

      time += dt
      advance(dt * speed)
      drawNetwork(pen, { isOnline, strength: network.strength() }, time, isOnline ? online : offline)

      files.forEach((file, i) => {
        const last = file.scars.at(-1)
        const isBack = network.isBack() && last !== undefined && file.got < PIECES

        drawFile(pen, file, {
          color: COLORS[i],
          name: names[i] ?? '',
          y: ROW.y + i * ROW.height,
          note: file.got >= PIECES ? done : isBack ? fill(resume, { piece: last + 1 }) : '',
          isStopped: !isOnline,
          time,
        })
      })
    },
  }
})
