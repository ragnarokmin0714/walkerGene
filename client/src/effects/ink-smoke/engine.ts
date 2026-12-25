import { defineShader } from '../core/shader'
import { createScreenShader } from '../core/webgl'
import { FRAGMENT } from './shader'
import type { InkSmokeParams } from './types'

const AZURE = [0, 0.58, 1] as const
/** 從煙已經散開的那一刻開始播（秒） */
const START = 36

export default defineShader<InkSmokeParams>(({ seed = 48 }) => ({
  // 每個像素都要算幾十次亂流，煙又本來就柔，用低一點的解析度畫
  pixelRatio: (ratio) => 0.8 * Math.min(ratio, 1),
  build: (gl) => {
    const locate = createScreenShader(gl, FRAGMENT)
    const uniforms = {
      size: locate('size'), time: locate('time'), seed: locate('seed'), density: locate('density'), color: locate('color'),
    }

    return ({ time, params: { density = 1, color = AZURE } }) => {
      gl.uniform2f(uniforms.size, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.uniform1f(uniforms.time, time + START)
      gl.uniform1f(uniforms.seed, seed)
      gl.uniform1f(uniforms.density, density)
      gl.uniform3f(uniforms.color, color[0], color[1], color[2])
    }
  },
}))
