import { createDeskPen, signedPercent, WARM } from '../core/desk'
import { clamp, ease, mix } from '../core/math'
import { createRandom, type Random } from '../core/random'
import { defineSketch } from '../core/sketch'
import { chartWidth } from '../core/terminal'
import { createTicker } from '../core/ticker'
import { layTiles, type Tile } from './layout'
import type { TreeMapParams } from './types'
import type { StageView } from '../core/stage'

const MARGIN = { side: 9, top: 26, bottom: 5 }
/** 每隔多久跳一次；白框每隔多久換一塊，一次跳過幾塊 */
const TICK = 1 / 16
const HOP = 0.7
const STRIDE = 7
/** 漲跌超過這麼多 % 時，顏色就到最濃 */
const FULL = 3.6
const RISE = [[30, 70, 44], [62, 214, 122]] as const
const FALL = [[82, 30, 34], [224, 60, 72]] as const
/** 小於這個字級就不寫字 */
const SMALLEST = 5
/** 行業名稱的字級，以及離下面那一塊多遠；漢字筆畫多，要大一點才看得清楚 */
const LATIN = { size: 8.2, lift: 5 }
const HAN = { size: 10.5, lift: 3 }
/** 行業名稱放不下時縮成幾成 */
const SHRINK = 6.6 / 8.2

/** 一起漲跌的部分加上各自的部分，慢慢被拉回 0 附近 */
function createDrift(random: Random, count: number) {
  const changes = Array.from({ length: count }, () => random.gauss() * 0.9)

  return {
    changes,
    tick: () => {
      const market = random.gauss()

      changes.forEach((change, i) => {
        changes[i] += (market * 0.4 + random.gauss()) * 0.035 - change * 0.002
      })
    },
  }
}

/** 開頭是漢字、假名或其他全形字 */
const isHan = (text: string): boolean => text > '\u2e7f'

/** 漢字和假名的寬度是英文字母的兩倍 */
const widthOf = (name: string): number => Array.from(name).reduce((sum, letter) => sum + (isHan(letter) ? 2 : 1), 0)

const tint = (change: number): string => {
  const [from, to] = change >= 0 ? RISE : FALL
  const depth = clamp(Math.abs(change) / FULL)

  return `rgb(${from.map((channel, i) => mix(channel, to[i], depth)).join(',')})`
}

/** 每次跳過 STRIDE 塊；總數剛好整除時改跳一塊，才輪得到每一塊 */
const strideFor = (count: number): number => (count % STRIDE ? STRIDE : 1)

export default defineSketch<TreeMapParams>(({ ctx, env, initial, params }) => {
  const { groups, seed = 21 } = initial
  const pen = createDeskPen(ctx, env.fonts, WARM.text)
  const { changes, tick } = createDrift(createRandom(seed), groups.reduce((sum, { items }) => sum + items.length, 0))
  const shown = [...changes]
  const drift = createTicker(TICK, tick)
  let plan: ReturnType<typeof layTiles> | null = null
  let laidOut = ''
  let current = 0
  const hop = createTicker(HOP, () => {
    current = (current + strideFor(changes.length)) % changes.length
  })

  const layOut = ({ width, height }: StageView) => {
    const key = `${width}x${height}`

    if (!plan || key !== laidOut) {
      laidOut = key
      plan = layTiles(groups, {
        x: MARGIN.side,
        y: MARGIN.top,
        width: Math.max(1, width - MARGIN.side * 2),
        height: Math.max(1, height - MARGIN.top - MARGIN.bottom),
      })
    }

    return plan
  }

  const drawHeading = ({ name, box: { x, y, width } }: Tile) => {
    const { size, lift } = isHan(name) ? HAN : LATIN

    ctx.font = `400 ${size}px ${env.fonts.mono}`

    const isTooWide = ctx.measureText(name).width > width

    pen.text(name, x, y - lift, { size: isTooWide ? size * SHRINK : size, color: WARM.dim, weight: 400 })
  }

  const drawTile = ({ name, box: { x, y, width, height } }: Tile, change: number) => {
    const [centre, middle] = [x + width / 2, y + height / 2]
    const size = Math.min(19, width / widthOf(name) * 1.16, height * 0.42)
    const hasNumber = height > size * 1.5 + 9

    pen.rect(x + 0.7, y + 0.7, width - 1.4, height - 1.4, tint(change))
    if (size <= SMALLEST) return

    pen.text(name, centre, middle + size * (hasNumber ? -0.05 : 0.36), {
      size, align: 'center', weight: 700, font: env.fonts.sans,
    })
    if (hasNumber) {
      pen.text(signedPercent(change), centre, middle + size * 0.72 + 3, {
        size: clamp(size * 0.72, 6, 11.4), align: 'center',
      })
    }
  }

  return {
    designWidth: chartWidth(680),
    frame: (view, dt) => {
      const { headings, tiles } = layOut(view)
      const step = dt * (params().speed ?? 1)

      drift(step)
      hop(step)
      headings.forEach(drawHeading)

      tiles.forEach((tile, i) => {
        shown[i] = view.still ? changes[i] : ease(shown[i], changes[i], dt, 0.3)
        drawTile(tile, shown[i])
        if (i !== current) return

        const { x, y, width, height } = tile.box

        pen.box([x + 1.2, y + 1.2, width - 2.4, height - 2.4], { stroke: '#fff', radius: 0, lineWidth: 1.6 })
      })
    },
  }
})
