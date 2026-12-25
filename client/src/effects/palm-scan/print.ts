import { clamp, mix, smooth, TAU } from '../core/math'
import { createRandom } from '../core/random'
import type { Point } from '../core/types'

/** 掌印的座標範圍 */
export const PALM = { width: 700, height: 970 }

/** 預先畫好的掌印解析度，是座標的幾倍 */
const DETAIL = 0.9
/** 兩條紋路之間的距離 */
const RIDGE = 7.6
/** 掌心各塊相接處有多圓 */
const BLEND = 46
/** 墨色：紋路與底色 */
const BRIGHT = [136, 226, 164]
const DEEP = [24, 74, 46]

/** 一塊指腹：兩端的圓連起來的形狀 */
interface Pad {
  from: Point
  to: Point
  radius: readonly [number, number]
}

/** 五根手指，各由指尖往掌心排；順序是拇指到小指 */
const FINGERS: readonly (readonly Pad[])[] = [
  [
    { from: [50, 452], to: [94, 512], radius: [47, 47] },
    { from: [116, 552], to: [150, 612], radius: [44, 38] },
  ],
  [
    { from: [196, 92], to: [210, 156], radius: [44, 43] },
    { from: [219, 200], to: [230, 268], radius: [41, 38] },
    { from: [241, 306], to: [270, 404], radius: [35, 32] },
  ],
  [
    { from: [345, 50], to: [354, 118], radius: [46, 44] },
    { from: [360, 164], to: [367, 240], radius: [42, 39] },
    { from: [371, 280], to: [383, 400], radius: [36, 32] },
  ],
  [
    { from: [478, 106], to: [480, 176], radius: [44, 43] },
    { from: [483, 220], to: [486, 298], radius: [41, 38] },
    { from: [487, 338], to: [488, 436], radius: [35, 31] },
  ],
  [
    { from: [654, 266], to: [646, 326], radius: [41, 39] },
    { from: [639, 368], to: [629, 430], radius: [37, 34] },
    { from: [620, 466], to: [602, 530], radius: [31, 29] },
  ],
]

/** 掌心：指根、拇指丘、小指丘、中間 */
const HEEL: readonly Pad[] = [
  { from: [304, 502], to: [588, 618], radius: [58, 56] },
  { from: [272, 664], to: [316, 836], radius: [100, 120] },
  { from: [560, 700], to: [512, 842], radius: [90, 118] },
  { from: [400, 620], to: [424, 760], radius: [96, 96] },
]

/** 掌心的三條主線，各是一條貝茲曲線：生命線、智慧線、感情線 */
const CREASES: readonly (readonly [Point, Point, Point, Point])[] = [
  [[262, 500], [384, 560], [424, 740], [404, 980]],
  [[262, 494], [380, 540], [500, 650], [654, 690]],
  [[664, 596], [540, 616], [440, 560], [404, 440]],
]

/** 指節的橫紋：在上一塊的尾端和下一塊的開頭之間，微微往下彎 */
const JOINTS: readonly (readonly [Point, Point, Point])[] = FINGERS.flatMap((finger) =>
  finger.slice(1).map((pad, i) => {
    const above = finger[i]
    const [x, y] = [(above.to[0] + pad.from[0]) / 2, (above.to[1] + pad.from[1]) / 2]
    const [dx, dy] = [pad.from[0] - above.to[0], pad.from[1] - above.to[1]]
    const reach = 54 / Math.hypot(dx, dy)

    return [[x - dy * reach, y + dx * reach], [x + dx * 0.22, y + dy * 0.22], [x + dy * reach, y - dx * reach]]
  }))

/** 五個指尖的中心，掃描環會鎖在這裡 */
export const TIPS: readonly Point[] = FINGERS.map(([{ from, to }]) =>
  [mix(from[0], to[0], 0.4), mix(from[1], to[1], 0.4)])

/** 平滑的二維亂數，範圍 0 到 1 */
function createNoise(seed: number) {
  const random = createRandom(seed)
  const grid = Float32Array.from({ length: 4096 }, random.next)
  const at = (i: number, j: number) => grid[(j & 63) << 6 | i & 63]

  return (x: number, y: number): number => {
    const i = Math.floor(x)
    const j = Math.floor(y)
    const u = smooth(x - i)

    return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), smooth(y - j))
  }
}

/** 到一塊指腹邊緣的距離，在裡面是負的 */
function distanceTo({ from, to, radius }: Pad, x: number, y: number): number {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
  const k = clamp(((x - from[0]) * dx + (y - from[1]) * dy) / (dx * dx + dy * dy))
  const [px, py] = [x - from[0] - dx * k, y - from[1] - dy * k]

  return Math.sqrt(px * px + py * py) - mix(radius[0], radius[1], k)
}

/** 到掌心邊緣的距離；四塊之間用平滑的最小值接起來 */
function distanceToHeel(x: number, y: number): number {
  let near = Infinity

  for (const pad of HEEL) {
    const distance = distanceTo(pad, x, y)
    const h = clamp((BLEND - Math.abs(near - distance)) / BLEND)

    near = Math.min(near, distance) - h * h * BLEND / 4
  }

  return near
}

/** 指腹上的紋路：指尖繞著一點打轉，越往下越橫 */
function padPhase({ from, to }: Pad, isTip: boolean, x: number, y: number): number {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1])
  const [ax, ay] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length]
  const [cx, cy] = isTip ? TIPS[FINGERS.findIndex(([pad]) => pad.from === from)] : from
  const along = (x - cx) * ax + (y - cy) * ay
  const across = (y - cy) * ax - (x - cx) * ay

  if (!isTip) return along + across * 0.2 + across * across * 0.004

  const whorl = Math.sqrt(across * across + along * along * 0.5)

  return mix(whorl, along + across * across * 0.006, smooth(clamp((along - 8) / 44)))
}

/** 掌心的紋路：左半繞著虎口，右半繞著手腕外側，沿生命線接起來 */
function heelPhase(x: number, y: number): number {
  const left = Math.hypot(x - 130, y - 590)
  const right = 709 - Math.hypot(x - 700, y - 1010)

  return mix(left, right, smooth(clamp((x - 270 - (y - 480) * 0.26) / 170)))
}

/** 某一點屬於哪一塊、離邊緣多遠 */
function locate(x: number, y: number) {
  let distance = distanceToHeel(x, y)
  let pad: Pad | undefined
  let isTip = false

  for (const finger of FINGERS) {
    for (let i = 0; i < finger.length; i++) {
      const near = distanceTo(finger[i], x, y)

      if (near < distance) [distance, pad, isTip] = [near, finger[i], i === 0]
    }
  }

  return { distance, pad, isTip }
}

/** 在掌印裡面隨機挑幾個特徵點；彼此保持距離 */
export function pickMinutiae(seed: number, count: number): Point[] {
  const random = createRandom(seed)
  const points: Point[] = []

  for (let tries = 0; points.length < count && tries < count * 60; tries++) {
    const [x, y] = [random.range(20, PALM.width - 20), random.range(20, PALM.height - 20)]
    const gap = 150 - tries * 100 / (count * 60)
    const isFree = points.every(([px, py]) => Math.hypot(px - x, py - y) > gap * 0.55)

    if (isFree && locate(x, y).distance < -12) points.push([x, y])
  }

  return points.sort((a, b) => a[1] - b[1])
}

/** 掌印：先畫在看不見的畫布上，掃描線到哪裡就算到哪裡，成本分散在每一格 */
export function createPrint(seed: number) {
  const canvas = document.createElement('canvas')
  const width = canvas.width = Math.round(PALM.width * DETAIL)
  const height = canvas.height = Math.round(PALM.height * DETAIL)
  const ctx = canvas.getContext('2d')
  const noise = createNoise(seed)
  let done = 0

  /** 一個像素：紋路、墨色深淺與邊緣 */
  const paint = (data: Uint8ClampedArray, at: number, x: number, y: number) => {
    const { distance, pad, isTip } = locate(x, y)
    const depth = -distance - (noise(x / 8, y / 8) - 0.5) * 9

    if (depth <= 0) return

    const base = pad ? padPhase(pad, isTip, x, y) : heelPhase(x, y)
    const phase = base + noise(x / 82, y / 82) * (isTip ? 14 : 44) + noise(x / 19 + 9, y / 19) * 6
    const crest = 0.5 + 0.5 * Math.cos(phase / RIDGE * TAU)
    const ridge = smooth(clamp((crest + (noise(x / 3, y / 3) - 0.5) * 0.7 - 0.3) / 0.4))
    const press = clamp((noise(x / 88 + 31, y / 88 + 7) - 0.16) * 2.3) * clamp(depth / 16 + 0.35)
    const light = ridge * (0.3 + 0.7 * press)

    for (let c = 0; c < 3; c++) data[at + c] = mix(DEEP[c], BRIGHT[c], light)
    data[at + 3] = 255 * clamp(depth / 5) * (0.4 + 0.6 * ridge * (0.45 + 0.55 * press))
  }

  /** 掌心主線是墨沒有壓到的地方，直接擦掉 */
  const crease = (top: number, rows: number) => {
    if (!ctx) return

    ctx.save()
    ctx.beginPath()
    ctx.rect(0, top, width, rows)
    ctx.clip()
    ctx.scale(DETAIL, DETAIL)
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'round'
    for (const [size, alpha] of [[14, 0.4], [6, 0.85]]) {
      ctx.lineWidth = size
      ctx.globalAlpha = alpha
      ctx.beginPath()
      for (const [start, a, b, end] of CREASES) {
        ctx.moveTo(...start)
        ctx.bezierCurveTo(...a, ...b, ...end)
      }
      for (const [start, middle, end] of JOINTS) {
        ctx.moveTo(...start)
        ctx.quadraticCurveTo(...middle, ...end)
      }
      ctx.stroke()
    }
    ctx.restore()
  }

  return {
    canvas,
    /** 把還沒算的紋路算到 y 為止 */
    revealTo: (y: number) => {
      const end = Math.min(height, Math.ceil(y * DETAIL))
      const rows = end - done

      if (!ctx || rows <= 0) return

      const image = ctx.createImageData(width, rows)

      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < width; column++) {
          paint(image.data, (row * width + column) * 4, column / DETAIL, (done + row) / DETAIL)
        }
      }

      ctx.putImageData(image, 0, done)
      crease(done, rows)
      done = end
    },
  }
}
