import { createGlLayer } from '../core/gl-layer'
import { createProgram } from '../core/webgl'
import { GROUP_COLORS, KIND_COLORS, LINK_COLORS } from './colors'
import { sizeOf, type Code } from './model'

export interface BallFrame {
  /** 3 × 3 的旋轉矩陣，一欄一欄排 */
  turn: readonly number[]
  /** 球的半徑是幾個設計稿像素，以及球心 */
  reach: number
  center: readonly [number, number]
  /** 0 照種類、1 照群組上色，中間是正在換 */
  byGroup: number
  /** 每一種點、每一種線畫不畫（1 或 0） */
  shown: readonly number[]
  shownLinks: readonly number[]
}

/** 相機離球心幾個半徑；近的點大一點 */
export const CAMERA = 5

const PLACE = `
uniform mat3 turn;
uniform vec2 scale, center;
varying float near;

vec4 place(vec3 at) {
  vec3 seen = turn * at;

  near = seen.z * .5 + .5;
  return vec4(center + seen.xy * scale * ${CAMERA}. / (${CAMERA}. - seen.z), -seen.z * .5, 1.);
}`

const DOT_VERTEX = `
attribute vec3 at, look;
uniform vec3 kinds[${KIND_COLORS.length}], groups[${GROUP_COLORS.length}];
uniform float shown[${KIND_COLORS.length}], byGroup, dotSize;
varying vec3 color;
${PLACE}
void main() {
  gl_Position = place(at);
  color = mix(kinds[int(look.y)], groups[int(look.z)], byGroup);
  gl_PointSize = dotSize * look.x * (.72 + .5 * near) * shown[int(look.y)];
  if (shown[int(look.y)] < .5) gl_Position = vec4(2., 2., 2., 1.);
}`

/** 愈後面愈接近紙的顏色，球才有前後 */
const DOT_FRAGMENT = `
precision mediump float;
varying vec3 color;
varying float near;
void main() {
  float far = length(gl_PointCoord - .5);
  float shape = smoothstep(.5, .4, far);
  if (shape < .3) discard;
  vec3 tone = mix(vec3(.95, .955, .99), color * (1. - .28 * smoothstep(.3, .5, far)), .42 + .58 * near);
  gl_FragColor = vec4(tone * shape, shape);
}`

const LINE_VERTEX = `
attribute vec3 at, look;
uniform vec3 kinds[${LINK_COLORS.length}];
uniform float shown[${KIND_COLORS.length}], shownLinks[${LINK_COLORS.length}];
varying vec4 color;
${PLACE}
void main() {
  gl_Position = place(at);
  color = vec4(kinds[int(look.z)], shown[int(look.x)] * shown[int(look.y)] * shownLinks[int(look.z)] * (.08 + .3 * near));
}`

const LINE_FRAGMENT = `
precision mediump float;
varying vec4 color;
void main() { gl_FragColor = vec4(color.rgb * color.a, color.a); }`

const STRIDE = 6

const channels = (hex: string): number[] => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)

const dotVertices = ({ nodes }: Code): Float32Array =>
  new Float32Array(nodes.flatMap((node) => [...node.at, sizeOf(node), node.kind, node.group % GROUP_COLORS.length]))

const lineVertices = ({ nodes, links }: Code): Float32Array =>
  new Float32Array(links.flatMap(({ from, to, kind }) => [from, to].flatMap((i) => [...nodes[i].at, nodes[from].kind, nodes[to].kind, kind])))

export function createBallLayer(code: Code) {
  const [dots, lines] = [dotVertices(code), lineVertices(code)]

  return createGlLayer<BallFrame>((gl) => {
    const prepare = (program: WebGLProgram, data: Float32Array) => {
      const buffer = gl.createBuffer()

      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)

      return {
        program, buffer, uniform: (name: string) => gl.getUniformLocation(program, name),
        fields: ['at', 'look'].map((name) => gl.getAttribLocation(program, name)),
      }
    }
    const dot = prepare(createProgram(gl, DOT_VERTEX, DOT_FRAGMENT), dots)
    const line = prepare(createProgram(gl, LINE_VERTEX, LINE_FRAGMENT), lines)

    gl.useProgram(dot.program)
    gl.uniform3fv(dot.uniform('kinds'), KIND_COLORS.flatMap(channels))
    gl.uniform3fv(dot.uniform('groups'), GROUP_COLORS.flatMap(channels))
    gl.useProgram(line.program)
    gl.uniform3fv(line.uniform('kinds'), LINK_COLORS.flatMap(channels))
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.enable(gl.DEPTH_TEST)

    return ({ width, height, ratio }, { turn, reach, center: [x, y], byGroup, shown, shownLinks }) => {
      for (const { program, buffer, uniform, fields } of [dot, line]) {
        gl.useProgram(program)
        gl.uniformMatrix3fv(uniform('turn'), false, turn)
        gl.uniform2f(uniform('scale'), reach * 2 / width, reach * 2 / height)
        gl.uniform2f(uniform('center'), x * 2 / width - 1, 1 - y * 2 / height)
        gl.uniform1fv(uniform('shown'), shown)
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        fields.forEach((field, i) => {
          gl.enableVertexAttribArray(field)
          gl.vertexAttribPointer(field, 3, gl.FLOAT, false, STRIDE * 4, i * 12)
        })

        if (program === dot.program) {
          gl.depthMask(true)
          gl.uniform1f(uniform('byGroup'), byGroup)
          gl.uniform1f(uniform('dotSize'), reach / 178 * 5.2 * ratio)
          gl.drawArrays(gl.POINTS, 0, dots.length / STRIDE)
        } else {
          // 線不寫入深度，才不會互相遮住；點後面的線還是看不到
          gl.depthMask(false)
          gl.uniform1fv(uniform('shownLinks'), shownLinks)
          gl.drawArrays(gl.LINES, 0, lines.length / STRIDE)
          gl.depthMask(true)
        }
      }
    }
  })
}
