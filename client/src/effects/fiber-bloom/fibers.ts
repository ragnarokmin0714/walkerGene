import { createGlLayer, type GlView } from '../core/gl-layer'
import { mix, TAU } from '../core/math'
import { createProgram } from '../core/webgl'
import type { Random } from '../core/random'
import type { Point } from '../core/types'

/** 一根纖維切成幾段 */
const SEGMENTS = 16
const STRIDE = 4

/** 一根纖維的脾氣：從哪個角度長出來，以及兩個亂數 */
export type Fiber = readonly [turn: number, length: number, curl: number]

export interface BloomFrame {
  time: number
  /** 0 是縮成一束往左右噴，1 是整朵打開 */
  open: number
  petals: number
  /** 一單位是幾個設計稿像素 */
  reach: number
}

/**
 * 根部圍成花瓣的形狀，往外長、尾端彎曲；縮起來時中間的洞變小，整束往左右拉長。
 * 和下面的 placeOf 是同一條式子。
 */
const VERTEX = `
attribute vec4 fiber;
uniform float time, open, petals;
uniform vec2 scale;
varying vec4 color;

void main() {
  float k = fiber.w;
  float a = fiber.x * 6.2831853;
  float lobe = pow(abs(cos(a * petals * .5 + time * .05)), .5);
  float root = mix(.08, .44, open) * mix(mix(.2, .58, open), 1., mix(.45 + .55 * lobe, lobe, open)) * (.84 + .28 * fiber.z);
  float span = mix(.74, .68, open) * (.35 + .9 * fiber.y);
  float bend = (fiber.z - .5) * .5 + .14 * sin(time * .6 + a * 3. + fiber.y * 5.);
  float turn = a + bend * k * k + .05 * sin(k * 9. + fiber.y * 40. + time);
  float r = root + span * k;
  vec2 p = vec2(cos(turn), sin(turn)) * r;

  p.x *= mix(1.55, 1., open);
  p.y *= mix(.78 - .3 * k, 1., open);
  p += .015 * vec2(sin(time * .7 + k * 4.), cos(time * .9 + k * 3.));
  gl_Position = vec4(p * scale, 0., 1.);

  float hot = exp(-k * mix(6., 4.4, open)) * mix(1.3, .7, open);
  float fade = pow(1. - k, .9) * smoothstep(0., .05, k + .02);
  color = vec4(vec3(1., .055, .04) + hot * vec3(0., .36, .24), fade * (.35 + .65 * fiber.y));
}`

const FRAGMENT = `
precision mediump float;
uniform float strength;
varying vec4 color;
void main() { gl_FragColor = vec4(color.rgb * color.a * strength, color.a * strength); }`

export const createFibers = (random: Random, count: number): Fiber[] =>
  Array.from({ length: count }, (_, i) => [(i + random.next()) / count, random.next(), random.next()] as const)

/** 沒有 WebGL 時用這個算出一根纖維經過哪裡 */
export function placeOf([turnShare, long, curl]: Fiber, k: number, { time, open, petals }: BloomFrame): Point {
  const a = turnShare * TAU
  const lobe = Math.abs(Math.cos(a * petals * 0.5 + time * 0.05)) ** 0.5
  const root = mix(0.08, 0.44, open) * mix(mix(0.2, 0.58, open), 1, mix(0.45 + 0.55 * lobe, lobe, open)) * (0.84 + 0.28 * curl)
  const bend = (curl - 0.5) * 0.5 + 0.14 * Math.sin(time * 0.6 + a * 3 + long * 5)
  const turn = a + bend * k * k + 0.05 * Math.sin(k * 9 + long * 40 + time)
  const r = root + mix(0.74, 0.68, open) * (0.35 + 0.9 * long) * k

  return [Math.cos(turn) * r * mix(1.55, 1, open), Math.sin(turn) * r * mix(0.78 - 0.3 * k, 1, open)]
}

export function createFiberLayer(fibers: readonly Fiber[]) {
  const vertices = new Float32Array(fibers.length * SEGMENTS * 2 * STRIDE)
  let at = 0

  for (const fiber of fibers) {
    for (let i = 0; i < SEGMENTS; i++) {
      for (const k of [i / SEGMENTS, (i + 1) / SEGMENTS]) {
        vertices.set([...fiber, k], at)
        at += STRIDE
      }
    }
  }

  return createGlLayer<BloomFrame>((gl) => {
    const program = createProgram(gl, VERTEX, FRAGMENT)
    const [time, open, petals, scale, strength] = ['time', 'open', 'petals', 'scale', 'strength']
      .map((name) => gl.getUniformLocation(program, name))
    const place = gl.getAttribLocation(program, 'fiber')

    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(place)
    gl.vertexAttribPointer(place, STRIDE, gl.FLOAT, false, 0, 0)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)

    return ({ width, height, ratio }: GlView, frame) => {
      gl.uniform1f(time, frame.time)
      gl.uniform1f(open, frame.open)
      gl.uniform1f(petals, frame.petals)
      gl.uniform2f(scale, frame.reach * 2 / width, frame.reach * 2 / height)
      // 纖維越多、線越細，每一根就要越淡，整朵花的亮度才會一樣
      gl.uniform1f(strength, 1500 * ratio / fibers.length * mix(0.55, 1, frame.open))
      gl.drawArrays(gl.LINES, 0, vertices.length / STRIDE)
    }
  })
}
