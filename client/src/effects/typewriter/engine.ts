import { ease } from '../core/math'
import { createPen } from '../core/pen'
import { defineSketch } from '../core/sketch'
import type { TypewriterParams } from './types'
import type { StageView } from '../core/stage'

const DESIGN_WIDTH = 460
const FONT_SIZE = 17
const ROW = 30
const INSET = 12
/** 打完一段停多久；游標多久閃一次 */
const PAUSE_SECONDS = 1.1
const BLINK_SECONDS = 0.5
/** 舊的幾行越往上越淡 */
const FADE = 0.16

/** 英文以單字、中文以字為單位換行，不會把單字切開 */
const splitWords = (text: string): string[] => text.match(/[\x21-\x7e]+ *| +|./gu) ?? []

export default defineSketch<TypewriterParams>(({ ctx, env, params }) => {
  let time = 0
  /** 目前打到第幾段、這一段打了幾個字、還要停多久 */
  let [at, typed, rest] = [0, 0, PAUSE_SECONDS]
  let scroll = 0
  const done: string[] = []
  const pen = createPen(ctx, {
    font: env.fonts.mono, size: FONT_SIZE, color: '#5bea9d', glow: [[0.35, 'aa'], [0.65, '33']],
  })

  const wrap = (text: string, width: number): string[] => {
    ctx.font = `400 ${FONT_SIZE}px ${env.fonts.mono}`

    const rows = ['']

    for (const word of splitWords(text)) {
      const longer = rows[rows.length - 1] + word

      if (rows[rows.length - 1] && ctx.measureText(longer.trimEnd()).width > width) rows.push(word)
      else rows[rows.length - 1] = longer
    }

    return rows
  }

  const type = (dt: number) => {
    const { lines, speed = 14, prompt = '> ' } = params()
    const line = prompt + (lines[at % lines.length] ?? '')
    const length = [...line].length

    if (typed < length) {
      typed = Math.min(length, typed + dt * speed)

      return
    }

    if ((rest -= dt) > 0) return

    done.push(line)
    at += 1
    typed = 0
    rest = PAUSE_SECONDS
  }

  const draw = ({ width, height, still }: StageView, dt: number) => {
    const { lines, color, prompt = '> ' } = params()
    const room = width - INSET * 2
    const line = [...prompt + (lines[at % lines.length] ?? '')]
    const visible = Math.max(1, Math.floor((height - INSET * 2) / ROW))

    // 早就捲出畫面的段落丟掉；捲動位置跟著往前移，畫面不會跳
    while (done.length > visible * 2) scroll -= wrap(done.shift() ?? '', room).length

    const old = done.flatMap((text) => wrap(text, room))
    const current = wrap(line.slice(0, Math.floor(typed)).join(''), room)
    const rows = [...old, ...current]
    const target = Math.max(0, rows.length - visible)

    scroll = still ? target : ease(scroll, target, dt, 0.08)

    rows.forEach((row, i) => {
      const y = INSET + (i - scroll + 0.7) * ROW
      const age = Math.max(0, old.length - i)

      if (y < -ROW) return

      ctx.globalAlpha = Math.max(0.12, 1 - age * FADE)
      pen.text(row, INSET, y, { color })
    })
    ctx.globalAlpha = 1
    if (Math.floor(time / BLINK_SECONDS) % 2 && typed >= line.length) return

    const last = rows.length - 1
    const cursor = INSET + ctx.measureText(rows[last]).width + 3

    ctx.fillStyle = color ?? '#5bea9d'
    ctx.fillRect(cursor, INSET + (last - scroll + 0.7) * ROW - FONT_SIZE * 0.82, FONT_SIZE * 0.55, FONT_SIZE)
  }

  return {
    designWidth: (width) => Math.min(width, DESIGN_WIDTH),
    // 停用動態時直接看到打完的一整段
    settle: 6,
    frame: (view, dt) => {
      time += dt
      type(dt)
      draw(view, dt)
    },
  }
})
