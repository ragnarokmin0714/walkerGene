import { defineSketch } from '../core/sketch'
import type { RollingNumberParams } from './types'
import type { StageView } from '../core/stage'

/** 滾一次多久；越左邊的位數晚一點點開始 */
const ROLL_SECONDS = 0.42
const STAGGER_SECONDS = 0.035
/** 字的大小與行高，佔畫布高度的比例 */
const SIZE = 0.72
const ROW = 0.9
const COLOR = '#eef2f8'
/** 上下緣這麼寬的一段漸漸變淡，字才不會像被切掉 */
const FADE = 0.16

interface Column {
  now: string
  before: string
  /** 1 是往上滾（數字變大），-1 是往下 */
  direction: number
  startedAt: number
}

/** 先快後慢，停下來時沒有突兀的煞車 */
const settle = (k: number): number => 1 - (1 - k) ** 4

export default defineSketch<RollingNumberParams>(({ ctx, env, initial, params }) => {
  let time = 0
  let shown = initial.value
  /** 由右往左排，位數變多時右邊的不會跟著動 */
  let columns: Column[] = []

  const setText = (text: string, direction: number) => {
    columns = [...text].reverse().map((now, i): Column => {
      const column = columns[i]

      if (column?.now === now) return column

      return { now, before: column?.now ?? '', direction, startedAt: time + i * STAGGER_SECONDS }
    })
  }

  const write = (value: number) => (params().format ?? String)(value)

  const refresh = () => {
    const value = params().value + Math.floor(time * (params().pace ?? 0))

    setText(write(value), value < shown ? -1 : 1)
    shown = value
  }

  const draw = ({ width, height, still }: StageView) => {
    const size = height * SIZE
    const row = height * ROW

    ctx.font = `700 ${size}px ${env.fonts.display}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = params().color ?? COLOR

    // 數字一律用同樣寬度，滾動時左右不會抖
    const digit = ctx.measureText('0').width * 1.06
    const widths = columns.map(({ now }) => /\d/.test(now) ? digit : ctx.measureText(now).width)
    const total = widths.reduce((sum, value) => sum + value, 0)
    const scale = Math.min(1, width / total)
    let x = width / 2 + total * scale / 2

    columns.forEach(({ now, before, direction, startedAt }, i) => {
      const k = still ? 1 : settle(Math.min(1, Math.max(0, (time - startedAt) / ROLL_SECONDS)))

      x -= widths[i] * scale / 2
      ctx.save()
      ctx.translate(x, height / 2)
      ctx.scale(scale, scale)
      ctx.fillText(now, 0, (1 - k) * row * direction)
      if (k < 1) ctx.fillText(before, 0, -k * row * direction)
      ctx.restore()
      x -= widths[i] * scale / 2
    })

    const mask = ctx.createLinearGradient(0, 0, 0, height)

    for (const [at, alpha] of [[0, 0], [FADE, 1], [1 - FADE, 1], [1, 0]]) mask.addColorStop(at, `rgba(0,0,0,${alpha})`)
    ctx.globalCompositeOperation = 'destination-in'
    ctx.fillStyle = mask
    ctx.fillRect(0, 0, width, height)
    ctx.globalCompositeOperation = 'source-over'
  }

  setText(write(initial.value), 1)

  return {
    settle: 0,
    frame: (view, dt) => {
      time += dt
      refresh()
      draw(view)
    },
  }
})
