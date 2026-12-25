import { get2d } from '../core/context'
import { TAU } from '../core/math'
import { defineSketch } from '../core/sketch'
import type { LedSignParams } from './types'

const DEFAULTS = { rows: 24, speed: 28 }
const UNLIT = '#171e22'
/** 透明度超過這個值，那顆燈才亮 */
const THRESHOLD = 110
/** 字級與基線佔總高度的比例 */
const FONT_SCALE = 0.84
const BASELINE = 0.8
const HALO = 0.4
/** 一顆燈小於這麼多像素時畫成方的，圓的會糊成一片 */
const MIN_ROUND = 5

interface Dots {
  lit: CanvasPattern
  unlit: CanvasPattern
}

/** 把所有段落印成一條點陣，一個像素就是一顆燈 */
function print({ segments, rows = DEFAULTS.rows }: LedSignParams, family: string): HTMLCanvasElement {
  const strip = document.createElement('canvas')
  const ctx = get2d(strip)
  const font = `700 ${Math.round(rows * FONT_SCALE)}px ${family}`

  ctx.font = font

  const widths = segments.map(({ text }) => Math.ceil(ctx.measureText(text).width) + rows * 2)

  // 改尺寸會重設畫布狀態，所以字型要再設一次
  strip.width = Math.max(1, widths.reduce((a, b) => a + b, 0))
  strip.height = rows
  ctx.font = font

  let x = 0

  segments.forEach(({ text, color }, i) => {
    ctx.fillStyle = color
    ctx.fillText(text, x, Math.round(rows * BASELINE))
    x += widths[i]
  })

  const image = ctx.getImageData(0, 0, strip.width, rows)

  for (let i = 3; i < image.data.length; i += 4) image.data[i] = image.data[i] > THRESHOLD ? 255 : 0
  ctx.putImageData(image, 0, 0)

  return strip
}

/** 一顆燈的底圖，鋪滿之後就是整面燈板 */
function createDots(ctx: CanvasRenderingContext2D, pitch: number): Dots | null {
  const [lit, unlit] = ['#fff', UNLIT].map((color) => {
    const tile = document.createElement('canvas')

    tile.width = pitch
    tile.height = pitch

    const pen = get2d(tile)

    pen.fillStyle = color
    if (pitch < MIN_ROUND) {
      pen.fillRect(0, 0, Math.max(1, pitch - 1), Math.max(1, pitch - 1))
    } else {
      pen.beginPath()
      pen.arc(pitch / 2, pitch / 2, pitch * 0.42, 0, TAU)
      pen.fill()
    }

    return ctx.createPattern(tile, 'repeat')
  })

  return lit && unlit ? { lit, unlit } : null
}

export default defineSketch<LedSignParams>(({ ctx, env, initial, params }) => {
  let offset = 0
  let strip = print(initial, env.fonts.sans)
  let dots: { pitch: number, patterns: Dots | null } = { pitch: 0, patterns: null }

  /** 以螢幕實際像素為單位畫，每顆燈才會一樣大 */
  const draw = () => {
    const { width, height } = ctx.canvas
    const pitch = Math.max(2, Math.floor(height / strip.height))

    if (dots.pitch !== pitch) dots = { pitch, patterns: createDots(ctx, pitch) }
    if (!dots.patterns) return

    const { lit, unlit } = dots.patterns
    const top = Math.floor((height - pitch * strip.height) / 2)
    const columns = Math.ceil(width / pitch)
    const run = () => {
      for (let x = -Math.floor(offset); x < columns; x += strip.width) {
        ctx.drawImage(strip, x * pitch, 0, strip.width * pitch, strip.height * pitch)
      }
    }
    const cover = (pattern: CanvasPattern) => {
      ctx.fillStyle = pattern
      ctx.fillRect(0, 0, width, strip.height * pitch)
    }

    ctx.setTransform(1, 0, 0, 1, 0, top)
    ctx.imageSmoothingEnabled = false
    run()
    ctx.globalCompositeOperation = 'destination-in'
    cover(lit)
    ctx.globalCompositeOperation = 'destination-over'
    cover(unlit)
    // 燈與燈之間的光暈：同一條點陣放大時讓它變模糊
    ctx.imageSmoothingEnabled = true
    ctx.globalAlpha = HALO
    run()
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }

  return {
    // 停用動態時停在第一個字，不要停在半句話中間
    settle: 0,
    frame: (view, dt) => {
      offset = (offset + dt * (params().speed ?? DEFAULTS.speed)) % strip.width
      draw()
    },
    update: (next, previous) => {
      const isSameText = next.segments === previous.segments && next.rows === previous.rows

      if (!isSameText) strip = print(next, env.fonts.sans)
    },
  }
})
