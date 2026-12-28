import { createGlLayer, type GlView } from '../core/gl-layer'
import { createProgram } from '../core/webgl'
import type { Random } from '../core/random'

/** 三層雲：上面金色、中間藍色、下面紅色。[顏色, 高度, 厚度, 往左右偏多少, 占多少] */
const BANDS = [
  { tint: [1, 0.76, 0.3], height: 0.14, thick: 0.1, lean: 0.1, share: 0.46 },
  { tint: [0.22, 0.68, 1], height: -0.02, thick: 0.05, lean: -0.12, share: 0.3 },
  { tint: [0.95, 0.2, 0.14], height: -0.16, thick: 0.075, lean: -0.24, share: 0.24 },
] as const
const LUMPS = 6
const STRIDE = 8

export interface Star {
  /** 中心附近的位置，-1 到 1 */
  place: readonly [number, number, number]
  color: string
  size: number
}

export interface Tilt {
  time: number
  /** 一單位是幾個設計稿像素 */
  reach: number
}

const hex = (tint: readonly number[]): string =>
  `#${tint.map((value) => Math.round(value * 255).toString(16).padStart(2, '0')).join('')}`

/** 塵埃一團一團聚在一起；每一團的中央放一顆星 */
export function createDust(random: Random, count: number) {
  const vertices = new Float32Array(count * STRIDE)
  const stars: Star[] = []
  let at = 0

  BANDS.forEach(({ tint, height, thick, lean, share }, band) => {
    const lumps = Array.from({ length: LUMPS }, (_, i) => [
      lean + ((i + random.next()) / LUMPS - 0.5) * 1.35, height + random.gauss() * thick * 0.8, random.gauss() * 0.3,
    ] as const)
    const amount = band === BANDS.length - 1 ? count - at / STRIDE : Math.round(count * share)

    for (const place of lumps) stars.push({ place, color: hex(tint), size: random.range(26, 64) })

    for (let i = 0; i < amount; i++) {
      const [x, y, z] = random.pick(lumps)
      const spread = random.range(0.5, 1.7)

      vertices.set([
        x + random.gauss() * 0.13 * spread, y + random.gauss() * thick * spread, z + random.gauss() * 0.16 * spread,
        random.range(0.7, 2.8), ...tint, random.range(0.2, 0.95),
      ], at)
      at += STRIDE
    }
  })

  return { vertices, stars }
}

/** 整片雲慢慢左右擺動，看得出前後；JS 與著色器用同一組角度 */
export const swingOf = (time: number) => ({ turn: 0.55 * Math.sin(time * 0.17), roll: 0.16 + 0.06 * Math.sin(time * 0.23) })

const VERTEX = `
attribute vec4 place, tint;
uniform float time, pixel, turn, roll;
uniform vec2 scale;
varying vec4 color;

void main() {
  float x = place.x * cos(turn) + place.z * sin(turn);
  float z = place.z * cos(turn) - place.x * sin(turn);
  float y = place.y + .012 * sin(time * .8 + place.x * 9. + place.z * 7.);
  float near = 2.6 / (2.6 - z);
  vec2 p = vec2(x * cos(roll) - y * sin(roll), x * sin(roll) + y * cos(roll)) * near;

  gl_Position = vec4(p * scale, 0., 1.);
  gl_PointSize = place.w * pixel * near;
  float twinkle = .7 + .3 * sin(time * 2. + place.x * 60. + place.y * 90.);
  color = vec4(tint.rgb, tint.a * twinkle);
}`

const FRAGMENT = `
precision mediump float;
varying vec4 color;
void main() {
  float a = color.a * smoothstep(1., .2, length(gl_PointCoord - .5) * 2.);
  gl_FragColor = vec4(color.rgb * a, a * .6);
}`

export function createDustLayer(vertices: Float32Array<ArrayBuffer>) {
  return createGlLayer<Tilt>((gl) => {
    const program = createProgram(gl, VERTEX, FRAGMENT)
    const [time, pixel, turn, roll, scale] = ['time', 'pixel', 'turn', 'roll', 'scale']
      .map((name) => gl.getUniformLocation(program, name))

    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)

    for (const [i, name] of ['place', 'tint'].entries()) {
      const at = gl.getAttribLocation(program, name)

      gl.enableVertexAttribArray(at)
      gl.vertexAttribPointer(at, 4, gl.FLOAT, false, STRIDE * 4, i * 16)
    }

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)

    return ({ width, height, ratio }: GlView, frame) => {
      const swing = swingOf(frame.time)

      gl.uniform1f(time, frame.time)
      gl.uniform1f(pixel, ratio)
      gl.uniform1f(turn, swing.turn)
      gl.uniform1f(roll, swing.roll)
      gl.uniform2f(scale, frame.reach * 2 / width, frame.reach * 2 / height)
      gl.drawArrays(gl.POINTS, 0, vertices.length / STRIDE)
    }
  })
}
