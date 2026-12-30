import { clamp } from '../core/math'
import { PAPER } from '../core/paper'
import type { CommitMapParams } from './types'
import type { Pen } from '../core/pen'

/** 時間軸：左右留多少、長條多高、整條佔多高 */
const PAD = 14
const BARS = 42

export const STRIP = 85

/** 放手之後停多久才繼續走 */
const PATIENCE = 3.5

interface Place {
  width: number
  /** 長條的底在哪裡 */
  base: number
}

/** 一週一根，每件作品疊一段；還沒走到的淡一點 */
function drawBars(pen: Pen, { groups, weeks }: CommitMapParams, { width, base }: Place, now: number) {
  const step = (width - PAD * 2) / weeks.length
  const totals = weeks.map((_, week) => groups.reduce((total, { weekly }) => total + (weekly[week] ?? 0), 0))
  const tallest = Math.max(1, ...totals)

  /** 上一個月份寫到哪裡；太擠就跳過這一個月 */
  let written = -Infinity

  weeks.forEach((day, week) => {
    const x = PAD + week * step
    let y = base

    pen.ctx.globalAlpha = (week + 0.5) / weeks.length <= now ? 1 : 0.28
    pen.rect(x + 1, base, step - 2, 1.5, PAPER.faint)
    for (const { weekly, color } of groups) {
      const height = (weekly[week] ?? 0) / tallest * BARS

      y -= height
      if (height) pen.rect(x + 1, y, step - 2, height, color)
    }

    // 換月份的那一週標上月份
    if (week && day.slice(5, 7) === weeks[week - 1].slice(5, 7) || x - written < 18) return

    written = x
    pen.ctx.globalAlpha = 1
    pen.text(day.slice(5, 7), x + 1, base + 14, { size: 9.5, color: PAPER.dim, weight: 700 })
  })
  pen.ctx.globalAlpha = 1
}

/** 走到哪一天、已經有幾筆 */
export function drawStrip(pen: Pen, params: CommitMapParams, place: Place, { now, count }: { now: number, count: number }) {
  const { width, base } = place
  const { weeks } = params
  const x = PAD + (width - PAD * 2) * now
  const top = base - BARS - 5
  const text = `${weeks[Math.min(weeks.length - 1, Math.floor(now * weeks.length))]}  ${count}`

  pen.line([0, base - BARS - 24], [width, base - BARS - 24], 'rgba(74,68,40,.22)')
  drawBars(pen, params, place, now)
  pen.line([x, top], [x, base + 3], PAPER.ink, 1.6)
  pen.ctx.font = `800 10.5px ${pen.font}`

  const wide = pen.ctx.measureText(text).width + 14
  const left = clamp(x - wide / 2, 2, width - wide - 2)

  pen.box([left, top - 15, wide, 17], { fill: PAPER.ink, radius: 2 })
  pen.text(text, left + wide / 2, top - 3, { size: 10.5, align: 'center', color: '#fff', weight: 800 })
}

/** 抓著時間軸往回拉；at 把滑鼠的位置換成設計稿座標 */
export function listenStrip(canvas: HTMLCanvasElement, { at, top, width, onMove }: {
  at: (event: PointerEvent) => readonly [number, number]
  /** 時間軸從哪裡開始 */
  top: () => number
  width: () => number
  onMove: (now: number) => void
}) {
  const listeners = new AbortController()
  const { signal } = listeners
  let isHeld = false
  let released = PATIENCE
  const move = (event: PointerEvent) => {
    released = 0
    onMove(clamp((at(event)[0] - PAD) / (width() - PAD * 2)))
  }

  const release = () => {
    isHeld = false
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (at(event)[1] < top()) return

    isHeld = true
    canvas.setPointerCapture(event.pointerId)
    move(event)
  }, { signal })
  canvas.addEventListener('pointermove', (event) => {
    if (isHeld) move(event)
  }, { signal })
  for (const name of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(name, release, { signal })

  return {
    isHeld: () => isHeld,
    /** 有人抓著，或剛放手 */
    isBusy: (dt: number) => {
      if (!isHeld) released += dt

      return isHeld || released < PATIENCE
    },
    stop: () => listeners.abort(),
  }
}
