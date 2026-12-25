import { defineShader } from '../core/shader'
import { createScreenShader } from '../core/webgl'
import { FRAGMENT } from './shader'
import type { AerialScanParams } from './types'

export default defineShader<AerialScanParams>(({ seed = 4, detail = 1, fps }) => ({
  fps,
  pixelRatio: (ratio) => detail * Math.min(ratio, 1.5),
  build: (gl) => {
    const locate = createScreenShader(gl, FRAGMENT)
    const uniforms = {
      size: locate('size'),
      ratio: locate('ratio'),
      time: locate('time'),
      seed: locate('seed'),
      zoom: locate('zoom'),
      boats: locate('boats'),
    }

    return ({ view, time, params: { zoom = 1.5, boats = 3 } }) => {
      gl.uniform2f(uniforms.size, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.uniform1f(uniforms.ratio, view.ratio)
      gl.uniform1f(uniforms.time, time)
      gl.uniform1f(uniforms.seed, seed)
      gl.uniform1f(uniforms.zoom, zoom)
      gl.uniform1f(uniforms.boats, boats)
    }
  },
}))
