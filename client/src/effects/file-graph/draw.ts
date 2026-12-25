import { clamp, mix, TAU } from '../core/math'
import { PAPER } from '../core/paper'
import { translucent, type Pen } from '../core/pen'
import { BIG, type Graph, type Lens, type Node } from './graph'
import type { Point } from '../core/types'

const PILL = 'rgba(248,244,219,.9)'
const EDGE = '#6b6754'
/** 從中央往資料夾跑的方塊有幾個 */
const RUNNERS = 6

/** 畫一格要知道的事：active 是鏡頭看著的那一團，-1 是全部 */
export interface Frame {
  pen: Pen
  graph: Graph
  lens: Lens
  hub: Point
  active: number
  time: number
  width: number
  height: number
}

/** 檔案之間的連線；兩端都是大檔案的畫深一點 */
export function drawLinks({ pen: { ctx }, graph: { nodes, links } }: Frame) {
  const [thin, strong] = [new Path2D(), new Path2D()]

  for (const [from, to] of links) {
    const [a, b] = [nodes[from], nodes[to]]

    if (!a.isOn || !b.isOn) continue

    const path = a.radius > BIG && b.radius > BIG ? strong : thin

    path.moveTo(a.x, a.y)
    path.lineTo(b.x, b.y)
  }

  ctx.strokeStyle = 'rgba(90,86,64,.17)'
  ctx.lineWidth = 0.7
  ctx.stroke(thin)
  ctx.strokeStyle = 'rgba(60,56,42,.55)'
  ctx.lineWidth = 1
  ctx.stroke(strong)
}

/** 中央連到第 i 個資料夾的弧線在哪裡轉彎 */
const bendOf = ([x, y]: Point, node: Node, i: number): Point =>
  [(x + node.x) / 2 + 10 * Math.sin(i), (y + node.y) / 2 - 10 * Math.cos(i)]

export function drawSpokes({ pen: { ctx }, graph: { clusters, nodes }, hub, active }: Frame) {
  clusters.forEach(({ first }, i) => {
    const node = nodes[first]

    if (!node.isOn) return

    ctx.beginPath()
    ctx.moveTo(...hub)
    ctx.quadraticCurveTo(...bendOf(hub, node, i), node.x, node.y)
    ctx.strokeStyle = i === active ? PAPER.ink : 'rgba(60,56,42,.5)'
    ctx.lineWidth = i === active ? 2 : 1
    ctx.stroke()
  })
}

/** 每一團分三批畫：小檔案、大檔案的外圈、大檔案 */
export function drawNodes({ pen: { ctx }, graph: { clusters, nodes }, lens, active, width, height }: Frame) {
  const scale = Math.sqrt(lens.zoom) * 1.12
  const isSeen = ({ x, y, isOn }: Node) => isOn && x >= -20 && x <= width + 20 && y >= -20 && y <= height + 20
  const dot = (path: Path2D, { x, y }: Node, radius: number) => {
    path.moveTo(x + radius, y)
    path.arc(x, y, radius, 0, TAU)
  }

  clusters.forEach(({ color, first, count }, i) => {
    const [soft, halo, hard] = [new Path2D(), new Path2D(), new Path2D()]
    const isLit = i === active || i === 0

    for (const node of nodes.slice(first, first + count)) {
      if (!isSeen(node)) continue

      const isBig = node.radius > BIG

      dot(isBig ? hard : soft, node, node.radius * scale)
      if (isBig) dot(halo, node, node.radius * scale * 1.75)
    }

    ctx.fillStyle = translucent(color, isLit ? 0.72 : 0.5)
    ctx.fill(soft)
    ctx.fillStyle = PILL
    ctx.fill(halo)
    ctx.strokeStyle = translucent(color, 0.4)
    ctx.lineWidth = 0.9
    ctx.stroke(halo)
    ctx.fillStyle = isLit ? color : translucent(color, 0.8)
    ctx.fill(hard)
  })
}

/** 沿著連線傳送的訊號 */
export function drawSignals({ pen, graph: { nodes, links } }: Frame, signals: readonly { link: number, progress: number }[]) {
  for (const { link, progress } of signals) {
    const [a, b] = links[link].map((i) => nodes[i])

    if (!a.isOn || !b.isOn || Math.hypot(a.x - b.x, a.y - b.y) <= 6) continue
    pen.disc(mix(b.x, a.x, progress), mix(b.y, a.y, progress), 1.9, PAPER.ink)
  }
}

/** 從中央往正在看的資料夾跑的小方塊 */
export function drawRunners({ pen, graph: { clusters, nodes }, hub, active, time }: Frame) {
  if (active < 0) return

  const node = nodes[clusters[active].first]
  const bend = bendOf(hub, node, active)

  for (let i = 0; i < RUNNERS; i++) {
    const u = (time * 0.55 + i / RUNNERS) % 1
    const w = 1 - u
    const at = (axis: 0 | 1, end: number) => w * w * hub[axis] + 2 * u * w * bend[axis] + u * u * end

    pen.rect(at(0, node.x) - 2.4, at(1, node.y) - 2.4, 4.8, 4.8, PAPER.ink)
  }
}

/** 中央的方塊，外面有一圈一圈的波紋 */
export function drawHub({ pen, hub: [x, y], lens, time }: Frame, label?: string) {
  const pulse = time % 2.4 / 2.4

  pen.ring(x, y, 12 + pulse * 26, translucent(PAPER.magenta, 0.5 * (1 - pulse)), 1.5)
  pen.box([x - 11, y - 11, 22, 22], { fill: PAPER.magenta, radius: 4 })
  pen.area([[x, y - 5], [x + 5, y], [x, y + 5], [x - 5, y]], '#fff')
  if (label && lens.zoom < 1.3) pen.text(label, x, y + 26, { size: 9.8, align: 'center', weight: 800 })
}

/** 資料夾的名牌；拉近看別的資料夾時，中央那一塊的先收起來 */
export function drawNames({ pen, graph: { clusters, nodes }, lens, active, width, height }: Frame, names: readonly string[]) {
  const { ctx } = pen

  clusters.forEach(({ color, first }, i) => {
    const node = nodes[first]
    const name = names[i]
    const isActive = i === active

    if (!name || !node.isOn || lens.zoom > 1.3 && i === 0 && !isActive) return

    const weight = isActive ? 800 : 600
    const [x, y] = [clamp(node.x, 40, width - 50), clamp(node.y - 17, 14, height - 34)]

    ctx.font = `${weight} 9.8px ${pen.font}`

    const wide = ctx.measureText(name).width + 16

    ctx.globalAlpha = i === clusters.length - 1 ? 0.8 : 1
    pen.box([x - wide / 2, y - 9, wide, 18], { fill: PILL, stroke: EDGE, radius: 9, lineWidth: 1.2 })
    pen.text(name, x, y + 3.5, { size: 9.8, color: isActive ? color : '#5f5b49', align: 'center', weight })
    ctx.globalAlpha = 1
  })
}

/** 停在某個檔案上的圈圈與檔名 */
export function drawTip({ pen, graph: { nodes }, time, width, height }: Frame, index: number, files: readonly string[]) {
  const { x, y, isOn } = nodes[index]
  const { ctx } = pen

  if (!files.length || !isOn || x < 20 || x > width - 60 || y < 20 || y > height - 60) return

  const text = `${files[index % files.length]} #${String(index % 97).padStart(2, '0')}`

  pen.ring(x, y, 9 + 3 * Math.sin(time * 5), PAPER.ink, 1.3)
  ctx.font = `800 9.6px ${pen.font}`

  const wide = ctx.measureText(text).width + 12

  pen.box([x + 10, y + 4, wide, 17], { fill: PAPER.sheet, stroke: PAPER.ink, radius: 0, lineWidth: 1.2 })
  pen.text(text, x + 16, y + 16, { weight: 800 })
}

/** 拉近時框住資料夾的四個角 */
export function drawFocus({ pen, lens, width }: Frame, [x, y]: Point, title: string) {
  const { ctx } = pen
  const [halfWidth, halfHeight] = [142, 104]

  ctx.globalAlpha = clamp((lens.zoom - 1) / 0.5)

  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const [cx, cy] = [x + sx * halfWidth, y + sy * halfHeight]

      pen.poly([[cx, cy - sy * 16], [cx, cy], [cx - sx * 16, cy]], PAPER.ink, 2)
    }
  }

  pen.text(title, clamp(x + halfWidth, 300, width - 8), y - halfHeight - 8, { size: 9.8, align: 'right', weight: 800 })
  ctx.globalAlpha = 1
}

/** 右下角的小地圖 */
export function drawMap({ pen, graph: { clusters }, lens, width, height }: Frame) {
  const [x, y] = [width - 86, height - 82]

  pen.box([x, y, 76, 54], { fill: 'rgba(248,244,219,.92)', stroke: EDGE, lineWidth: 1.2 })
  for (const cluster of clusters) pen.disc(x + 36 + cluster.x * 0.1, y + 27 + cluster.y * 0.1, 1.7, cluster.color)
  pen.disc(x + 38, y + 27, 2, PAPER.ink)
  if (lens.zoom <= 1.05) return

  const [wide, high] = [76 / lens.zoom, 54 / lens.zoom]

  pen.box([
    clamp(x + 36 + lens.x * 0.1 - wide / 2, x, x + 76 - wide),
    clamp(y + 27 + lens.y * 0.1 - high / 2, y, y + 54 - high),
    wide,
    high,
  ], { stroke: PAPER.ink, radius: 0, lineWidth: 1.3 })
}
