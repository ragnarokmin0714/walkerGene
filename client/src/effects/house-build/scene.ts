import { createGl2Layer } from '../core/gl-layer'
import { createProgram } from '../core/webgl'
import { SUN, SUN_VIEW, type Lens } from './camera'
import { buildHouse, type Part } from './model'
import {
  DEPTH_FRAGMENT, DEPTH_VERTEX, EDGE_FRAGMENT, EDGE_VERTEX, FACE_FRAGMENT, FACE_VERTEX, SHEET_FRAGMENT, SHEET_VERTEX,
} from './shaders'
import type { Placed, Scene, Solid } from './flight'
import type { Mesh } from './mesh'

type Gl = WebGL2RenderingContext
type Bitmaps = ReadonlyMap<string, HTMLCanvasElement>

/** 陰影圖的邊長 */
const SHADOW_SIZE = 2048
/** 地面，也就是紙的顏色 */
const PAPER = [32 / 255, 38 / 255, 46 / 255] as const
/** 圖紙用第一個貼圖位置，陰影用第二個 */
const SHEET_UNIT = 0
const SHADOW_UNIT = 1
/** 位置 3、朝向 3、顏色與材質 4 */
const FACE_LAYOUT = [3, 3, 4]

function link(gl: Gl, vertex: string, fragment: string) {
  const program = createProgram(gl, vertex, fragment)
  const places = new Map<string, WebGLUniformLocation | null>()

  return {
    use: () => gl.useProgram(program),
    at: (name: string): WebGLUniformLocation | null => {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name))

      return places.get(name) ?? null
    },
  }
}

type Shader = ReturnType<typeof link>

/** 把頂點送進顯示卡；layout 是每個頂點依序有哪幾組數字 */
function upload(gl: Gl, data: Float32Array<ArrayBuffer>, layout: readonly number[]) {
  const stride = layout.reduce((sum, size) => sum + size, 0)
  const array = gl.createVertexArray()
  let offset = 0

  gl.bindVertexArray(array)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)

  layout.forEach((size, i) => {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride * 4, offset * 4)
    offset += size
  })

  return { array, count: data.length / stride }
}

type Uploaded = ReturnType<typeof upload>

/** 只記深度的畫面，用來算陰影 */
function createShadow(gl: Gl) {
  const texture = gl.createTexture()
  const buffer = gl.createFramebuffer()

  gl.activeTexture(gl.TEXTURE0 + SHADOW_UNIT)
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(
    gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHADOW_SIZE, SHADOW_SIZE, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null,
  )

  for (const [name, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
    [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
  ]) gl.texParameteri(gl.TEXTURE_2D, name, value)

  gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texture, 0)
  gl.drawBuffers([gl.NONE])
  gl.readBuffer(gl.NONE)
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)

  return (draw: () => void) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
    gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    draw()
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
  }
}

/** 圖紙：第一次用到時才送進顯示卡 */
function createSheets(gl: Gl, bitmaps: Bitmaps) {
  const shader = link(gl, SHEET_VERTEX, SHEET_FRAGMENT)
  const quad = upload(gl, new Float32Array(20), [3, 2])
  const buffer = gl.getParameter(gl.ARRAY_BUFFER_BINDING) as WebGLBuffer
  const textures = new Map<string, WebGLTexture>()
  const sharp = gl.getExtension('EXT_texture_filter_anisotropic')

  const bind = (key: string) => {
    const known = textures.get(key)
    const bitmap = bitmaps.get(key)

    gl.activeTexture(gl.TEXTURE0 + SHEET_UNIT)

    if (known || !bitmap) {
      gl.bindTexture(gl.TEXTURE_2D, known ?? null)

      return
    }

    const texture = gl.createTexture()

    textures.set(key, texture)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

    if (sharp) {
      const best = gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number

      gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, best))
    }
  }

  return ({ matrix }: Lens, placed: readonly Placed[], gloom: number) => {
    shader.use()
    gl.uniformMatrix4fv(shader.at('view'), false, matrix)
    gl.uniformMatrix4fv(shader.at('sunView'), false, SUN_VIEW)
    gl.uniform1i(shader.at('sheet'), SHEET_UNIT)
    gl.uniform1i(shader.at('shadow'), SHADOW_UNIT)
    gl.uniform1f(shader.at('gloom'), gloom)
    gl.uniform3f(shader.at('paper'), ...PAPER)
    gl.bindVertexArray(quad.array)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)

    for (const { key, corners: [a, b, c, d], alpha } of placed) {
      if (alpha <= 0) continue

      bind(key)
      gl.uniform1f(shader.at('alpha'), alpha)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array([...a, 0, 0, ...b, 1, 0, ...d, 0, 1, ...c, 1, 1]))
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, quad.count)
    }
  }
}

/** 用某個著色器畫出指定的幾塊 */
function drawSolids(gl: Gl, shader: Shader, solids: readonly Solid[], meshes: Record<Part, Uploaded>, mode: number) {
  for (const { part, reveal, lift } of solids) {
    const { array, count } = meshes[part]

    gl.uniform1f(shader.at('lift'), lift)
    gl.uniform1f(shader.at('reveal'), reveal)
    gl.bindVertexArray(array)
    gl.drawArrays(mode, 0, count)
  }
}

export interface SceneFrame {
  lens: Lens
  scene: Scene
}

/** 整棟房子的立體場景：先算陰影，再畫地上的圖紙、房子、描邊，最後是玻璃與飛起來的圖 */
export function createScene(bitmaps: Bitmaps) {
  const { parts, glass } = buildHouse()
  const pack = <K extends string>(meshes: Record<K, Mesh>, list: keyof Mesh) =>
    Object.entries<Mesh>(meshes).map(([name, mesh]) => [name as K, new Float32Array(mesh[list])] as const)
  const vertices = { faces: pack(parts, 'faces'), edges: pack(parts, 'edges'), glass: pack(glass, 'faces') }

  return createGl2Layer<SceneFrame>((gl) => {
    const send = <K extends string>(list: readonly (readonly [K, Float32Array<ArrayBuffer>])[], layout: readonly number[]) =>
      Object.fromEntries(list.map(([name, data]) => [name, upload(gl, data, layout)])) as Record<K, Uploaded>
    const faces = send(vertices.faces, FACE_LAYOUT)
    const edges = send(vertices.edges, [3])
    const panes = send(vertices.glass, FACE_LAYOUT)
    const [face, edge, depth] = [
      link(gl, FACE_VERTEX, FACE_FRAGMENT), link(gl, EDGE_VERTEX, EDGE_FRAGMENT), link(gl, DEPTH_VERTEX, DEPTH_FRAGMENT),
    ]
    const intoShadow = createShadow(gl)
    const drawSheets = createSheets(gl, bitmaps)

    const setFace = ({ eye, matrix }: Lens, { sweep, day, glow, lamps }: Scene) => {
      face.use()
      gl.uniformMatrix4fv(face.at('view'), false, matrix)
      gl.uniformMatrix4fv(face.at('sunView'), false, SUN_VIEW)
      gl.uniform1i(face.at('shadow'), SHADOW_UNIT)
      gl.uniform3f(face.at('sun'), ...SUN)
      gl.uniform3f(face.at('eye'), ...eye)
      gl.uniform1f(face.at('sweep'), sweep)
      gl.uniform1f(face.at('day'), day)
      gl.uniform1f(face.at('glow'), glow)
      gl.uniform4fv(face.at('lamps'), lamps)
    }

    return (_, { lens, scene }) => {
      const { solids } = scene

      gl.enable(gl.DEPTH_TEST)
      gl.disable(gl.BLEND)
      gl.enable(gl.POLYGON_OFFSET_FILL)

      intoShadow(() => {
        depth.use()
        gl.uniformMatrix4fv(depth.at('view'), false, SUN_VIEW)
        gl.polygonOffset(1.5, 3)
        drawSolids(gl, depth, solids, faces, gl.TRIANGLES)
      })

      gl.clearColor(...PAPER, 1)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.disable(gl.DEPTH_TEST)
      drawSheets(lens, scene.ground, scene.gloom)
      gl.enable(gl.DEPTH_TEST)

      // 面稍微往後推，描邊才不會被吃掉一半
      setFace(lens, scene)
      gl.polygonOffset(1, 1)
      drawSolids(gl, face, solids, faces, gl.TRIANGLES)
      gl.disable(gl.POLYGON_OFFSET_FILL)

      gl.enable(gl.BLEND)
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
      edge.use()
      gl.uniformMatrix4fv(edge.at('view'), false, lens.matrix)
      gl.uniform1f(edge.at('sweep'), scene.sweep)
      drawSolids(gl, edge, solids, edges, gl.LINES)

      gl.depthMask(false)
      face.use()
      gl.uniform1f(face.at('lift'), 0)
      gl.uniform1f(face.at('reveal'), 99)

      for (const side of scene.glass) {
        gl.bindVertexArray(panes[side].array)
        gl.drawArrays(gl.TRIANGLES, 0, panes[side].count)
      }

      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      drawSheets(lens, scene.flying, 0)
      gl.depthMask(true)
    }
  })
}
