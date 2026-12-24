import { clamp, TAU } from '../core/math'
import { createRandom, type Random } from '../core/random'
import { createStage, type StageView } from '../core/stage'
import { createScreenShader, getWebgl } from '../core/webgl'
import { fragmentShader, MAX_BALLS } from './shader'
import type { MetaballsParams } from './types'
import type { EffectFactory } from '../core/types'

const RADII = [0.43, 0.40, 0.36, 0.30, 0.25, 0.19, 0.15, 0.13]
/** 用暖色的球 */
const WARM = new Set([1, 4])
const PINK = [1, 0.21, 0.80] as const
/** 逐像素計算很吃力，用較低的解析度畫，表面本來就是顆粒，看不出差別 */
const QUALITY = 0.75
/** 整群球需要的寬高比；畫面比這個窄時縮小，避免球跑出去 */
const CLUSTER_ASPECT = 1.2

interface Ball {
  radius: number
  phaseX: number
  phaseY: number
  speed: number
}

const createBalls = (random: Random, count: number): Ball[] =>
  RADII.slice(0, count).map((radius) => ({
    radius,
    phaseX: random.range(0, TAU),
    phaseY: random.range(0, TAU),
    speed: random.range(0.16, 0.34),
  }))

/** 每顆球各走自己的利薩如曲線，整群再一起慢慢聚攏、散開 */
function placeBall(ball: Ball, index: number, time: number): [number, number, number, number] {
  const { radius, phaseX, phaseY, speed } = ball
  const gather = 0.72 + 0.28 * Math.sin(time * 0.23)
  const at = time * speed

  return [
    (0.64 * Math.sin(at + phaseX) + 0.2 * Math.sin(at * 2.3 + phaseY)) * gather,
    (0.52 * Math.cos(at * 1.2 + phaseY) + 0.14 * Math.sin(at * 2.1 + phaseX)) * gather,
    0.3 * Math.sin(at * 0.9 + index * 2),
    radius,
  ]
}

function createRenderer(gl: WebGLRenderingContext, count: number) {
  const locate = createScreenShader(gl, fragmentShader(count))
  const uniforms = {
    balls: locate('b'), warm: locate('w'), time: locate('t'), aspect: locate('a'), hot: locate('hot'),
  }
  const positions = new Float32Array(MAX_BALLS * 4)
  const warm = new Float32Array(MAX_BALLS).map((_, i) => (WARM.has(i) ? 1 : 0))

  return (balls: readonly Ball[], view: StageView, time: number, color: readonly number[]) => {
    const aspect = view.width / view.height
    const fit = Math.max(1, CLUSTER_ASPECT / aspect)

    balls.forEach((ball, i) => positions.set(placeBall(ball, i, time), i * 4))
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.uniform4fv(uniforms.balls, positions)
    gl.uniform1fv(uniforms.warm, warm)
    gl.uniform1f(uniforms.time, time)
    gl.uniform2f(uniforms.aspect, aspect * fit, fit)
    gl.uniform3f(uniforms.hot, color[0], color[1], color[2])
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}

/** 融球：一群互相吸附的顆粒球，用 WebGL 逐像素計算 */
const createMetaballs: EffectFactory<MetaballsParams> = (canvas, initial, env) => {
  let params = initial
  let time = 0
  const count = clamp(Math.round(initial.count ?? 7), 3, MAX_BALLS)
  const gl = getWebgl(canvas)
  const balls = createBalls(createRandom(initial.seed ?? 9), count)
  const listeners = new AbortController()
  let render: ReturnType<typeof createRenderer> | null = createRenderer(gl, count)

  const stage = createStage({
    canvas,
    env,
    pixelRatio: (ratio) => QUALITY * Math.min(ratio, 1.5),
    frame: (view, dt) => {
      time += dt * (params.speed ?? 1)
      render?.(balls, view, time, params.color ?? PINK)
    },
  })

  // 顯示卡被別的分頁搶走時會失去環境；先停住，還回來再重建
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    render = null
  }, { signal: listeners.signal })
  canvas.addEventListener('webglcontextrestored', () => {
    render = createRenderer(gl, count)
    stage.redraw()
  }, { signal: listeners.signal })

  return {
    update: (next) => {
      params = next
      stage.redraw()
    },
    setMotion: stage.setMotion,
    destroy: () => {
      listeners.abort()
      stage.destroy()
      // 瀏覽器同時只給十幾個 WebGL 環境，離開就還回去
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

export default createMetaballs
