import { get2d } from '../core/context'
import { createPen } from '../core/pen'
import { createRandom } from '../core/random'
import { beginFrame, createStage, type StageView } from '../core/stage'
import { createCamera } from './camera'
import { FIT_DESIGN } from './constants'
import { rotate, rotation } from './geometry'
import {
  drawArcs, drawBackdrop, drawCage, drawCore, drawGimbals, drawLattice, drawNodes, drawSpokes,
  type Scene,
} from './layers'
import { arcPath, createArc, createNetwork, type Network } from './network'
import { createAlerts, createReticle, drawHubs, drawLeaders, drawNotes, type HubSpot } from './overlays'
import { listenPointer } from './pointer'
import type { OrbitGlobeParams, OrbitPalette } from './types'
import type { Random } from '../core/random'
import type { EffectFactory } from '../core/types'

const BASE_RADIUS = 238
const LABELLED_PER_HUB = 17

const PALETTE: OrbitPalette = { primary: '#ffb800', highlight: '#ffd75a', alarm: '#f52f57' }

const fitDesign = (cssWidth: number, cssHeight: number) =>
  cssWidth / Math.min(cssWidth, cssHeight) * FIT_DESIGN

/** 每格推進弧線；壽命到了就換一條新的 */
function growArcs(network: Network, random: Random, dt: number) {
  for (const arc of network.arcs) {
    arc.age += dt
    if (arc.age > arc.life) Object.assign(arc, createArc(random, network.nodes), { age: 0 })
  }
}

/** 軌道球：金色核心、環架、會自己重新接線的網路，大節點可以點選 */
const createOrbitGlobe: EffectFactory<OrbitGlobeParams> = (canvas, initial, env) => {
  let params = initial
  let spots: HubSpot[] = []
  let time = 0
  const ctx = get2d(canvas)
  const random = createRandom(initial.seed ?? 5)
  const network = createNetwork(random, initial.hubs.length)
  const camera = createCamera(random)
  const drawAlerts = createAlerts(random, () => params)
  const drawReticle = createReticle(random)
  const pen = createPen(ctx, {
    font: env.fonts.mono,
    size: 10.5,
    color: '#6b827e',
    glow: [[0.3, '99'], [0.6, '2c']],
  })

  const compose = (view: StageView, dt: number): Scene => {
    camera.step(dt, time)

    const { pitch, yaw, roll, zoom } = camera.now
    const matrix = rotation(pitch, yaw, roll)

    growArcs(network, random, dt)

    return {
      pen,
      view,
      network,
      matrix,
      yaw,
      time,
      fonts: env.fonts,
      palette: { ...PALETTE, ...params.palette },
      cx: Math.floor(view.width / 2),
      cy: Math.round(view.height / 2) + 3,
      radius: BASE_RADIUS * zoom,
      points: network.nodes.map((node) => rotate(matrix, node.position, node.radius)),
      hubPoints: network.hubs.map((hub) => rotate(matrix, hub, 0.8)),
      arcs: network.arcs.map((arc) => arcPath(arc, network.nodes, matrix)),
    }
  }

  const frame = (view: StageView, dt: number) => {
    time += dt

    const scene = compose(view, dt)

    beginFrame(ctx, view)
    drawBackdrop(scene)
    drawLattice(scene, false)
    ctx.globalCompositeOperation = 'lighter'
    pen.glow(scene.cx, scene.cy, scene.radius * 0.98, '#c98a00', 0.42)
    drawArcs(scene, false, dt)
    drawGimbals(scene, dt)
    drawSpokes(scene)
    drawCage(scene)
    ctx.globalCompositeOperation = 'source-over'
    drawCore(scene)
    drawLattice(scene, true)
    ctx.globalCompositeOperation = 'lighter'
    drawArcs(scene, true, dt)
    drawNodes(scene, dt)
    ctx.globalCompositeOperation = 'source-over'
    drawNotes(scene, params.notes ?? [], network.hubs.length * LABELLED_PER_HUB)
    drawAlerts(scene, dt)
    spots = drawHubs(scene, params)
    drawLeaders(scene, params)
    drawReticle(scene, dt)
  }

  const stage = createStage({ canvas, env, frame, designWidth: fitDesign })
  let motion = env.motion

  const applyFocus = () => {
    const index = params.hubs.findIndex((hub) => hub.id === params.focus)

    if (index < 0) camera.release()
    else camera.focus(network.hubs[index], !motion)

    stage.redraw()
  }

  const stopPointer = listenPointer(canvas, {
    params: () => params,
    spots: () => spots,
    drag: (dx, dy) => {
      camera.drag(dx, dy)
      stage.redraw()
    },
  })

  if (params.focus) applyFocus()

  return {
    update: (next) => {
      const focusChanged = next.focus !== params.focus

      params = next
      if (focusChanged) applyFocus()
      else stage.redraw()
    },
    setMotion: (enabled) => {
      motion = enabled
      stage.setMotion(enabled)
    },
    destroy: () => {
      stopPointer()
      stage.destroy()
    },
  }
}

export default createOrbitGlobe
