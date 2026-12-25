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

/** 編譯並連結一組著色器 */
export function createProgram(gl: WebGLRenderingContext, vertexSource: string, fragmentSource: string): WebGLProgram {
  const program = gl.createProgram()

  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertexSource))
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragmentSource))
  gl.linkProgram(program)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? 'WebGL program did not link')
  }

  return program
}

/** 編譯並啟用全螢幕著色器，回傳查詢 uniform 位置的函式 */
export function createScreenShader(gl: WebGLRenderingContext, fragmentSource: string) {
  const program = createProgram(gl, VERTEX_SHADER, fragmentSource)

  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)

  const position = gl.getAttribLocation(program, 'p')

  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  return (name: string) => gl.getUniformLocation(program, name)
}
