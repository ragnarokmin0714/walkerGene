import { createGlLayer, type GlView } from '../core/gl-layer'
import { createProgram } from '../core/webgl'
import { headVertices, lineVertices, solidVertices, STRIDE, TUBE, type Fiber, type Pin } from './geometry'
import type { Vec3 } from '../core/earth'

export interface TorusFrame {
  time: number
  /** 環自己轉到哪裡 */
  spin: number
  /** 3 × 3 的旋轉矩陣，一欄一欄排 */
  turn: readonly number[]
  /** 一單位是幾個設計稿像素，以及環的中心 */
  reach: number
  center: readonly [number, number]
  /** 亮起來的是第幾組、什麼顏色、有多亮（0 到 1） */
  active: number
  tint: Vec3
  glow: number
}

/** 和 geometry.ts 的 surface 是同一條式子 */
const SURFACE = `
uniform mat3 turn;
uniform vec2 scale, center;

vec4 place(float u, float v, float lift, out vec3 facing) {
  vec3 normal = vec3(cos(v) * cos(u), cos(v) * sin(u), sin(v));
  vec3 at = turn * (vec3(cos(u), sin(u), 0.) + normal * (${TUBE} + lift));

  facing = turn * normal;
  return vec4(center + at.xy * scale * 6. / (6. - at.z), -at.z * .2, 1.);
}`

const SOLID_VERTEX = `
attribute vec2 angles;
varying float light;
${SURFACE}
void main() {
  vec3 facing;
  gl_Position = place(angles.x, angles.y, -.02, facing);
  light = max(0., facing.z * .55 - facing.x * .3 + facing.y * .2);
}`

const SOLID_FRAGMENT = `
precision mediump float;
varying float light;
void main() { gl_FragColor = vec4(mix(vec3(.012, .018, .034), vec3(.062, .078, .128), light), 1.); }`

const LINE_VERTEX = `
attribute vec4 where;
attribute vec3 kind;
uniform float time, spin, active, glow, dotSize;
uniform vec3 tint;
varying vec4 color;
${SURFACE}
void main() {
  vec3 facing;
  float seed = where.w, k = kind.x, isPin = kind.z;
  float sway = .018 * sin(where.x * 5. + seed * 40. + time * .6) * (1. - isPin);

  gl_Position = place(where.x + spin + sway, where.y + sway, where.z, facing);

  float mine = (1. - step(.5, abs(kind.y - active))) * glow;
  float edge = 1. - abs(facing.z);
  float spark = smoothstep(.09, 0., abs(k - fract(time * .16 + seed * 9.) * 1.4 + .2)) * step(.72, seed);
  float strand = (.62 + .3 * edge * edge + .9 * spark) * pow(max(0., sin(k * 3.1416)), .4);
  float needle = mix(.14, .95, edge * edge) * mix(.45, 1., k);
  vec3 plain = mix(vec3(.66, .73, .9), vec3(.93, .95, 1.), seed);

  color = vec4(mix(plain, tint * 1.35, mine), mix(strand, needle, isPin) * (1. + 1.5 * mine) * (1. - .3 * glow * (1. - mine)));
  gl_PointSize = dotSize * (.7 + .6 * seed + .5 * mine);
}`

const LINE_FRAGMENT = `
precision mediump float;
uniform float strength, isDot;
varying vec4 color;
void main() {
  float shape = mix(1., smoothstep(.5, .2, length(gl_PointCoord - .5)), isDot);
  gl_FragColor = vec4(color.rgb * color.a * strength * shape, color.a * strength * shape);
}`

/** 畫線的著色器每格要更新的數字 */
const VALUES = ['time', 'spin', 'active', 'glow', 'dotSize', 'isDot', 'strength'] as const

type Value = (typeof VALUES)[number]

/** 亮度是照這麼多根纖維調的 */
const USUAL = 2200

export function createTorusLayer(fibers: readonly Fiber[], pins: readonly Pin[]) {
  const [lines, heads, solid] = [lineVertices(fibers, pins), headVertices(pins), solidVertices(96, 48)]
  const needles = pins.length * 2

  return createGlLayer<TorusFrame>((gl) => {
    const [body, thread] = [createProgram(gl, SOLID_VERTEX, SOLID_FRAGMENT), createProgram(gl, LINE_VERTEX, LINE_FRAGMENT)]
    const store = (data: Float32Array) => {
      const buffer = gl.createBuffer()

      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)

      return buffer
    }
    const buffers = { solid: store(solid), lines: store(lines), heads: store(heads) }
    const [angles, where, kind] = [
      gl.getAttribLocation(body, 'angles'), gl.getAttribLocation(thread, 'where'), gl.getAttribLocation(thread, 'kind'),
    ]
    const views = new Map([body, thread].map((program) => [
      program, (['turn', 'scale', 'center'] as const).map((name) => gl.getUniformLocation(program, name)),
    ]))
    const values = new Map(VALUES.map((name) => [name, gl.getUniformLocation(thread, name)]))
    const tint = gl.getUniformLocation(thread, 'tint')

    const aim = (program: WebGLProgram, { width, height }: GlView, frame: TorusFrame) => {
      const [turn, scale, center] = views.get(program) ?? []
      const [x, y] = frame.center

      gl.useProgram(program)
      gl.uniformMatrix3fv(turn, false, frame.turn)
      gl.uniform2f(scale, frame.reach * 2 / width, frame.reach * 2 / height)
      gl.uniform2f(center, x * 2 / width - 1, 1 - y * 2 / height)
    }

    const drawSolid = () => {
      gl.disable(gl.BLEND)
      gl.enable(gl.DEPTH_TEST)
      gl.depthMask(true)
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.solid)
      gl.enableVertexAttribArray(angles)
      gl.vertexAttribPointer(angles, 2, gl.FLOAT, false, 0, 0)
      gl.drawArrays(gl.TRIANGLES, 0, solid.length / 2)
    }

    const bind = (buffer: WebGLBuffer | null) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.enableVertexAttribArray(where)
      gl.vertexAttribPointer(where, 4, gl.FLOAT, false, STRIDE * 4, 0)
      gl.enableVertexAttribArray(kind)
      gl.vertexAttribPointer(kind, 3, gl.FLOAT, false, STRIDE * 4, 16)
    }

    return (view, frame) => {
      const set = (name: Value, value: number) => gl.uniform1f(values.get(name) ?? null, value)
      const count = lines.length / STRIDE

      gl.depthMask(true)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      aim(body, view, frame)
      drawSolid()

      aim(thread, view, frame)
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE)
      gl.depthMask(false)
      for (const name of ['time', 'spin', 'active', 'glow'] as const) set(name, frame[name])
      gl.uniform3f(tint, ...frame.tint)
      set('dotSize', 2.6 * view.ratio)
      set('isDot', 0)
      bind(buffers.lines)
      // 纖維越多，每一根就要越淡，整個環的亮度才會一樣
      set('strength', 0.62 * Math.min(1.6, view.ratio) * USUAL / Math.max(1, fibers.length))
      gl.drawArrays(gl.LINES, 0, count - needles)
      set('strength', 0.7)
      gl.drawArrays(gl.LINES, count - needles, needles)
      set('isDot', 1)
      set('strength', 1)
      bind(buffers.heads)
      gl.drawArrays(gl.POINTS, 0, pins.length)
    }
  })
}
