/** 蓋滿畫布的一個大三角形，所有像素都交給片段著色器 */
const VERTEX_SHADER = `attribute vec2 p;
varying vec2 v;
void main() { v = p; gl_Position = vec4(p, 0., 1.); }`

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type)

  if (!shader) throw new Error('WebGL shader could not be created')

  gl.shaderSource(shader, source)
  gl.compileShader(shader)

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? 'WebGL shader did not compile')
  }

  return shader
}

/** 編譯並啟用全螢幕著色器，回傳查詢 uniform 位置的函式 */
export function createScreenShader(gl: WebGLRenderingContext, fragmentSource: string) {
  const program = gl.createProgram()

  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER))
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragmentSource))
  gl.linkProgram(program)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? 'WebGL program did not link')
  }

  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)

  const position = gl.getAttribLocation(program, 'p')

  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  return (name: string) => gl.getUniformLocation(program, name)
}

/** 取得 WebGL 環境；拿不到時直接報錯，由元件顯示替代內容 */
export function getWebgl(canvas: HTMLCanvasElement): WebGLRenderingContext {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })

  if (!gl) throw new Error('WebGL is not available')

  return gl
}
