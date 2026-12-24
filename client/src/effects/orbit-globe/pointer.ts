import { FIT_DESIGN } from './constants'
import type { HubSpot } from './overlays'
import type { OrbitGlobeParams } from './types'

interface PointerTargets {
  params: () => OrbitGlobeParams
  spots: () => HubSpot[]
  drag: (yaw: number, pitch: number) => void
}

const TURN_PER_PIXEL = 0.006
/** 移動超過這個距離就當成拖曳，放開時不算點擊 */
const CLICK_SLOP = 5
const HIT_PADDING = 10

/** 左右拖曳轉動、點徽章選取；上下滑動留給頁面捲動 */
export function listenPointer(canvas: HTMLCanvasElement, targets: PointerTargets): () => void {
  const controller = new AbortController()
  const { signal } = controller
  let last: { x: number, y: number } | null = null
  let travelled = 0
  let hovered: string | null = null

  const hubAt = (event: PointerEvent): string | null => {
    const rect = canvas.getBoundingClientRect()
    const scale = Math.min(rect.width, rect.height) / FIT_DESIGN
    const x = (event.clientX - rect.left) / scale
    const y = (event.clientY - rect.top) / scale
    let best: string | null = null
    let depth = -0.1

    targets.spots().forEach((spot, i) => {
      const isHit = Math.hypot(spot.x - x, spot.y - y) < spot.radius + HIT_PADDING

      if (!isHit || spot.depth <= depth) return

      best = targets.params().hubs[i].id
      depth = spot.depth
    })

    return best
  }

  const hover = (id: string | null) => {
    if (id === hovered) return

    hovered = id
    canvas.style.cursor = id ? 'pointer' : ''
    targets.params().onHover?.(id)
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return

    last = { x: event.clientX, y: event.clientY }
    travelled = 0
    canvas.setPointerCapture(event.pointerId)
  }, { signal })

  canvas.addEventListener('pointermove', (event) => {
    if (!last) {
      hover(hubAt(event))

      return
    }

    const dx = event.clientX - last.x
    const dy = event.clientY - last.y

    last = { x: event.clientX, y: event.clientY }
    travelled += Math.abs(dx) + Math.abs(dy)
    if (travelled > CLICK_SLOP) targets.drag(dx * TURN_PER_PIXEL, dy * TURN_PER_PIXEL)
  }, { signal })

  canvas.addEventListener('pointerup', (event) => {
    const wasClick = last !== null && travelled <= CLICK_SLOP

    last = null
    if (!wasClick) return

    const id = hubAt(event)

    if (id) targets.params().onSelect?.(id)
  }, { signal })

  canvas.addEventListener('pointercancel', () => {
    last = null
  }, { signal })
  canvas.addEventListener('pointerleave', () => hover(null), { signal })

  return () => controller.abort()
}
