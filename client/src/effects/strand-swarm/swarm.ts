import { createGlLayer, type GlView } from '../core/gl-layer'
import { createProgram } from '../core/webgl'
import type { Curve } from './curves'
import type { Random } from '../core/random'

/** 一條線切成幾段 */
const SEGMENTS = 150
/** 每個頂點十六個數字，分成四組 */
const GROUPS = ['place', 'orbit', 'pose', 'tint'] as const
const STRIDE = GROUPS.length * 4
/** 同一批線錯開不到一個像素多畫兩次，看起來比較粗 */
const NUDGES = [[0, 0], [0.7, 0.5], [-0.5, 0.7]] as const

/**
 * place：離頭多遠（0 到 1）與飄開的方向；orbit：半徑、速度、兩個起點；
 * pose：傾斜、翻轉、上下擺動、尾巴長度；tint：顏色與亮度。
 */
const VERTEX = `
attribute vec4 place, orbit, pose, tint;
uniform float time, isDust, pixel;
uniform vec2 scale, shift;
varying vec4 color;

vec3 turn(vec3 p, float a, float b) {
  float y = p.y * cos(a) - p.z * sin(a);
  float z = p.y * sin(a) + p.z * cos(a);
  return vec3(p.x * cos(b) + z * sin(b), y, z * cos(b) - p.x * sin(b));
}

void main() {
  float s = time * orbit.y - place.x * pose.w * sign(orbit.y);
  vec3 p = vec3(cos(s + orbit.z), sin(s * pose.z + orbit.w) * .8, sin(s + orbit.z) * .9) * orbit.x;
  p.x += .2 * orbit.x * sin(s * 2.3 + orbit.w);
  p.y += .2 * orbit.x * cos(s * 1.7 + orbit.z);
  p = turn(p, pose.x, pose.y);
  p += place.yzw * isDust * (.022 + .10 * place.x);
  p = turn(p, .25 * sin(time * .11), time * .07);

  float near = 3.2 / (3.2 - p.z);
  float k = 1. - place.x;
  float alpha = (isDust > .5 ? .24 + .6 * k * k : .07 + .93 * k * k) * tint.a;

  gl_Position = vec4(p.xy * near * scale + shift, 0., 1.);
  gl_PointSize = pixel * (.7 + 1.3 * tint.a * near);
  if (place.x < .001 && isDust > .5) {
    alpha = 1.;
    gl_PointSize = pixel * 6.5 * near;
  }
  color = vec4(mix(tint.rgb, vec3(1.), .25 * k * k * k), alpha * (.55 + .45 * smoothstep(-1., 1., p.z)));
}`

const FRAGMENT = `
precision highp float;
uniform float isDust;
varying vec4 color;

void main() {
  float a = color.a;
  if (isDust > .5) a *= smoothstep(1., .15, length(gl_PointCoord - .5) * 2.);
  gl_FragColor = vec4(color.rgb * a, a * .6);
}`

/** 線與塵埃的頂點；塵埃隨機挑一條線，飄在它附近 */
function createVertices(random: Random, curves: readonly Curve[], dust: number) {
  const lines: number[] = []
  const points: number[] = []
  const add = (list: number[], curve: Curve, place: readonly number[], alpha: number) => {
    const { radius, pace, phase, lean, roll, sway, length, color } = curve
    const channel = (at: number) => parseInt(color.slice(at, at + 2), 16) / 255

    list.push(...place, radius, pace, ...phase, lean, roll, sway, length, channel(1), channel(3), channel(5), alpha)
  }

  for (const curve of curves) {
    const alpha = curve.isComet ? 0.8 : random.range(0.22, 0.62)

    for (let i = 0; i < SEGMENTS; i++) {
      add(lines, curve, [i / SEGMENTS, 0, 0, 0], alpha)
      add(lines, curve, [(i + 1) / SEGMENTS, 0, 0, 0], alpha)
    }

    add(points, curve, [0, 0, 0, 0], 1)
  }

  for (let i = 0; i < dust; i++) {
    const curve = random.pick(curves)
    const back = random.next() ** 0.8 * 0.98 + 0.01

    add(points, curve, [back, random.gauss(), random.gauss(), random.gauss()], random.range(0.25, 1))
  }

  return { lines: new Float32Array(lines), points: new Float32Array(points) }
}

interface SwarmFrame {
  time: number
  /** 中心在圖層的哪裡，以及一單位是幾個設計稿像素 */
  center: readonly [number, number]
  reach: readonly [number, number]
}

/** 用顯示卡畫線與塵埃；亮的地方疊起來會更亮 */
export function createSwarm(random: Random, curves: readonly Curve[], dust: number) {
  const vertices = createVertices(random, curves, dust)

  return createGlLayer<SwarmFrame>((gl) => {
    const program = createProgram(gl, VERTEX, FRAGMENT)
    const uniform = (name: string) => gl.getUniformLocation(program, name)
    const [time, isDust, pixel, scale, shift] = ['time', 'isDust', 'pixel', 'scale', 'shift'].map(uniform)
    const upload = (data: Float32Array<ArrayBuffer>) => {
      const buffer = gl.createBuffer()

      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)

      return { buffer, count: data.length / STRIDE }
    }
    const bind = (buffer: WebGLBuffer | null) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)

      GROUPS.forEach((name, i) => {
        const at = gl.getAttribLocation(program, name)

        gl.enableVertexAttribArray(at)
        gl.vertexAttribPointer(at, 4, gl.FLOAT, false, STRIDE * 4, i * 16)
      })
    }
    const lines = upload(vertices.lines)
    const points = upload(vertices.points)

    gl.useProgram(program)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)

    return ({ width, height, ratio }: GlView, frame) => {
      const [halfWidth, halfHeight] = [width / 2, height / 2]
      const [x, y] = [frame.center[0] / halfWidth - 1, 1 - frame.center[1] / halfHeight]

      gl.uniform1f(time, frame.time)
      gl.uniform1f(pixel, ratio)
      gl.uniform2f(scale, frame.reach[0] / halfWidth, frame.reach[1] / halfHeight)
      gl.uniform1f(isDust, 0)
      bind(lines.buffer)

      for (const [dx, dy] of NUDGES) {
        gl.uniform2f(shift, x + dx / halfWidth, y + dy / halfHeight)
        gl.drawArrays(gl.LINES, 0, lines.count)
      }

      gl.uniform2f(shift, x, y)
      gl.uniform1f(isDust, 1)
      bind(points.buffer)
      gl.drawArrays(gl.POINTS, 0, points.count)
    }
  })
}
