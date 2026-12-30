import { find } from '../kit'

/** 每一格拉一條線到圈上的編號；窄畫面的格子排在下面，就不畫線 */

const COUNT = 10
/** 編號那一圈的半徑，占畫布邊長的比例；和特效裡的數字相同 */
const RADIUS = 262 / 640

/** 第幾格接到圈上的第幾個：右邊由上往下是 1 到 5，左邊由下往上是 6 到 10 */
const slotOf = (tile: number): number => (tile % 2 ? (tile - 1) / 2 : COUNT - 1 - tile / 2)

export function drawWires(): void {
  const svg = find<SVGSVGElement>('.wires')
  const stage = find('.stage')
  const core = find('[data-fx="core"]')

  const draw = () => {
    const frame = stage.getBoundingClientRect()
    const box = core.getBoundingClientRect()
    const side = Math.min(box.width, box.height)
    const center = [box.left - frame.left + box.width / 2, box.top - frame.top + box.height / 2]
    const paths = [...stage.querySelectorAll('.tile')].map((tile) => {
      const index = Number((tile as HTMLElement).dataset.tile)
      const rect = tile.getBoundingClientRect()
      const isRight = index % 2 === 1
      const x = (isRight ? rect.left : rect.right) - frame.left
      const y = rect.top - frame.top + rect.height / 2
      const angle = -Math.PI / 2 + Math.PI * 2 * (slotOf(index) + 0.5) / COUNT
      const to = [center[0] + Math.cos(angle) * side * RADIUS, center[1] + Math.sin(angle) * side * RADIUS]
      const bend = (to[0] - x) * 0.6

      return `<path class="t${index}" d="M${x} ${y}C${x + bend} ${y} ${to[0] - bend * 0.4} ${to[1]} ${to[0]} ${to[1]}"/>`
    })

    svg.setAttribute('viewBox', `0 0 ${frame.width} ${frame.height}`)
    svg.innerHTML = paths.join('')
  }

  new ResizeObserver(draw).observe(stage)
}
