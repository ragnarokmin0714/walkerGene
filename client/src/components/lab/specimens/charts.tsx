import {
  Activity, ArrowUpDown, Blocks, BrickWall, Calculator, CalendarClock, ChartArea, ChartCandlestick, ChartColumnStacked, ChartLine,
  ChartNoAxesColumnIncreasing, ChartScatter, ChartSpline, Flame, FlipVertical2, GitCompareArrows, Layers2, LayoutPanelLeft, ListChecks, ListOrdered,
  Signature, Spline, Table2, TrendingUpDown, WavesLadder,
} from 'lucide-react'
import { BlockStream } from '@/effects/block-stream'
import { BookHeat } from '@/effects/book-heat'
import { BubbleTape } from '@/effects/bubble-tape'
import { Candles } from '@/effects/candles'
import { fill } from '@/effects/core/text'
import { DepthWalls } from '@/effects/depth-walls'
import { FollowRibbon } from '@/effects/follow-ribbon'
import { GlowArea } from '@/effects/glow-area'
import { HeatField } from '@/effects/heat-field'
import { LagBars } from '@/effects/lag-bars'
import { LinkMatrix } from '@/effects/link-matrix'
import { LongShort } from '@/effects/long-short'
import { MinuteWall } from '@/effects/minute-wall'
import { MirrorFlow } from '@/effects/mirror-flow'
import { PeakBars } from '@/effects/peak-bars'
import { PriceGrid } from '@/effects/price-grid'
import { PriceLadder } from '@/effects/price-ladder'
import { RankTable } from '@/effects/rank-table'
import { RunSteps } from '@/effects/run-steps'
import { SampleTraces } from '@/effects/sample-traces'
import { ScoreLadder } from '@/effects/score-ladder'
import { ShareBars } from '@/effects/share-bars'
import { TideGauge } from '@/effects/tide-gauge'
import { TreeMap } from '@/effects/tree-map'
import { WaterLine } from '@/effects/water-line'
import { YieldCurve } from '@/effects/yield-curve'
import { monthDay } from '@/lib/date'
import { define, PAPER, SPEED, type Displays } from './define'
import { RANKED, sectorsOf, stagesOf } from './samples/market'
import { BLOCKS, BLOCK_SIZE } from './samples/projects'
import { BUSIEST } from './samples/site'

/** 走勢與圖表 */
export const CHARTS = {
  glowArea: define({
    icon: ChartSpline,
    Effect: GlowArea,
    seed: 9,
    sliders: [
      { key: 'points', min: 20, max: 240, step: 10, initial: 120, rebuild: true },
      { key: 'chance', min: 0.2, max: 0.7, step: 0.01, initial: 0.45, rebuild: true },
      { key: 'speed', min: 0, max: 12, step: 0.5, initial: 1 },
    ],
    params: ({ seed, points, chance, speed }) => ({ seed, points, chance, speed }),
  }),
  candles: define({
    icon: ChartCandlestick,
    Effect: Candles,
    seed: 25,
    sliders: [
      { key: 'candles', min: 20, max: 120, step: 1, initial: 72, rebuild: true },
      { key: 'speed', min: 0, max: 8, step: 0.1, initial: 1 },
    ],
    params: ({ seed, candles, speed }) => ({ seed, count: candles, speed, format: (price) => price.toFixed(2) }),
  }),
  treeMap: define({
    icon: LayoutPanelLeft,
    Effect: TreeMap,
    seed: 21,
    sliders: [SPEED],
    params: ({ seed, speed }, { treeMap: { captions } }) => ({ seed, groups: sectorsOf(captions), speed }),
  }),
  followRibbon: define({
    icon: Spline,
    Effect: FollowRibbon,
    seed: 9,
    sliders: [{ key: 'lag', min: 0.2, max: 4, step: 0.1, initial: 1.8, rebuild: true }, SPEED],
    params: ({ seed, lag, speed }) => ({ seed, lag, speed }),
  }),
  tideGauge: define({
    icon: Activity,
    Effect: TideGauge,
    seed: 9,
    sliders: [{ key: 'gain', min: 0.2, max: 3, step: 0.1, initial: 1 }, SPEED],
    params: ({ seed, gain, speed }) => ({ seed, gain, speed }),
  }),
  rankTable: define({
    icon: ListOrdered,
    Effect: RankTable,
    seed: 21,
    sliders: [SPEED],
    params: ({ seed, speed }, { rankTable: { captions } }) => ({
      seed, items: RANKED, mine: RANKED[0].name, labels: captions, speed,
    }),
  }),
  depthWalls: define({
    icon: BrickWall,
    Effect: DepthWalls,
    className: 'aspect-[3/1] h-auto',
    seed: 9,
    sliders: [{ key: 'walls', min: 1, max: 5, step: 1, initial: 2, rebuild: true }, SPEED],
    params: ({ seed, walls, speed }) => ({ seed, walls, speed }),
  }),
  priceLadder: define({
    icon: ArrowUpDown,
    Effect: PriceLadder,
    seed: 9,
    sliders: [
      { key: 'lag', min: 0.2, max: 4, step: 0.1, initial: 1.2 },
      { key: 'speed', min: 0, max: 6, step: 0.1, initial: 1 },
    ],
    params: ({ seed, lag, speed }) => ({ seed, lag, speed }),
  }),
  mirrorFlow: define({
    icon: FlipVertical2,
    Effect: MirrorFlow,
    seed: 21,
    sliders: [SPEED],
    params: ({ seed, speed }, { mirrorFlow: { captions } }) => ({ seed, speed, labels: captions }),
  }),
  shareBars: define({
    icon: ChartColumnStacked,
    Effect: ShareBars,
    sliders: [SPEED],
    params: ({ speed }, { shareBars: { captions: { title, note } } }) => ({
      title,
      bars: BUSIEST.map(({ week, total, project, share }) => ({
        name: monthDay(week), value: total, share, note: fill(note, { project, percent: Math.round(share * 100) }),
      })),
      speed,
    }),
  }),
  runSteps: define({
    icon: TrendingUpDown,
    Effect: RunSteps,
    seed: 9,
    sliders: [
      { key: 'chance', min: 0, max: 1, step: 0.01, initial: 0.5, rebuild: true },
      { key: 'count', min: 20, max: 300, step: 10, initial: 120, rebuild: true },
      { key: 'speed', min: 0, max: 12, step: 0.5, initial: 1 },
    ],
    params: ({ seed, chance, count, speed }) => ({ seed, chance, count, speed }),
  }),
  yieldCurve: define({
    icon: ChartLine,
    Effect: YieldCurve,
    sliders: [SPEED],
    params: ({ speed }, { yieldCurve: { captions } }) => ({
      frames: stagesOf(captions),
      labels: {
        title: captions.title,
        terms: [captions.months, captions.five, captions.ten, captions.thirty] as const,
        gap: captions.gap,
        inverted: captions.inverted,
      },
      speed,
    }),
  }),
  lagBars: define({
    icon: GitCompareArrows,
    Effect: LagBars,
    className: 'aspect-[3/2] h-auto',
    seed: 9,
    sliders: [
      { key: 'shift', min: -20, max: 20, step: 1, initial: 6 },
      { key: 'noise', min: 0, max: 1, step: 0.05, initial: 0.3 },
      { key: 'speed', min: 0, max: 8, step: 0.5, initial: 1 },
    ],
    params: ({ seed, shift, noise, speed }) => ({
      seed, shift, noise, speed, range: ['-20', '0', '+20'] as const,
    }),
  }),
  linkMatrix: define({
    icon: Table2,
    Effect: LinkMatrix,
    className: 'aspect-[3/2] h-auto',
    seed: 9,
    sliders: [
      { key: 'size', min: 2, max: 9, step: 1, initial: 6, rebuild: true },
      { key: 'speed', min: 0, max: 8, step: 0.1, initial: 1 },
    ],
    params: ({ seed, size, speed }) => ({ seed, size, speed }),
  }),
  priceGrid: define({
    icon: Calculator,
    Effect: PriceGrid,
    seed: 12,
    sliders: [SPEED],
    params: ({ seed, speed }, { priceGrid: { captions } }) => ({ seed, speed, labels: captions }),
  }),
  heatField: define({
    icon: Flame,
    Effect: HeatField,
    className: 'aspect-[2/1] h-auto',
    seed: 9,
    sliders: [
      { key: 'blobs', min: 1, max: 20, step: 1, initial: 10, rebuild: true },
      { key: 'cells', min: 12, max: 80, step: 4, initial: 44, rebuild: true },
      { key: 'speed', min: 0, max: 6, step: 0.1, initial: 1 },
    ],
    params: ({ seed, blobs, cells = 44, speed }) => ({
      seed,
      blobs,
      grid: [cells, Math.round(cells / 2)] as const,
      speed,
    }),
  }),
  waterLine: define({
    icon: WavesLadder,
    Effect: WaterLine,
    seed: 9,
    sliders: [
      { key: 'lean', min: -1, max: 1, step: 0.05, initial: 0.3, rebuild: true },
      SPEED,
    ],
    params: ({ seed, lean, speed }, { waterLine: { captions } }) => ({
      seed, lean, speed, labels: captions,
    }),
  }),
  peakBars: define({
    icon: ChartNoAxesColumnIncreasing,
    Effect: PeakBars,
    seed: 9,
    sliders: [
      { key: 'columns', min: 8, max: 64, step: 1, initial: 32, rebuild: true },
      { key: 'gain', min: 0.2, max: 1.6, step: 0.05, initial: 1 },
      SPEED,
    ],
    params: ({ seed, columns, gain, speed }) => ({ seed, columns, gain, speed }),
  }),
  sampleTraces: define({
    icon: Signature,
    Effect: SampleTraces,
    frame: PAPER,
    seed: 9,
    sliders: [
      { key: 'noise', min: 0, max: 1, step: 0.05, initial: 0.25 },
      SPEED,
    ],
    params: ({ seed, noise, speed }, { sampleTraces: { captions: { pulse, breath, step } } }) => ({
      seed, noise, speed, names: [pulse, breath, step],
    }),
  }),
  scoreLadder: define({
    icon: ListChecks,
    Effect: ScoreLadder,
    seed: 9,
    sliders: [{ key: 'pass', min: 40, max: 80, step: 1, initial: 62, rebuild: true }, SPEED],
    params: ({ seed, pass, speed }, { scoreLadder: { captions: { signal, sure, cost, ...labels } } }) => ({
      seed, pass, speed, labels: { ...labels, parts: [signal, sure, cost] as const },
    }),
  }),
  bubbleTape: define({
    icon: ChartScatter,
    Effect: BubbleTape,
    seed: 9,
    sliders: [{ key: 'bulk', min: 0, max: 1, step: 0.05, initial: 0.3, rebuild: true }, SPEED],
    params: ({ seed, bulk, speed }, { bubbleTape: { captions } }) => ({ seed, bulk, speed, labels: captions }),
  }),
  blockStream: define({
    icon: Blocks,
    Effect: BlockStream,
    sliders: [SPEED],
    params: ({ speed }, { blockStream: { captions } }) => ({
      ...BLOCKS, speed, title: fill(captions.title, { size: BLOCK_SIZE }),
    }),
  }),
  minuteWall: define({
    icon: CalendarClock,
    Effect: MinuteWall,
    seed: 9,
    sliders: [{ key: 'surprise', min: 0, max: 0.2, step: 0.01, initial: 0.05, rebuild: true }, SPEED],
    params: ({ seed, surprise, speed }, { minuteWall: { captions } }) => ({ seed, jumps: surprise, speed, labels: captions }),
  }),
  bookHeat: define({
    icon: Layers2,
    Effect: BookHeat,
    seed: 9,
    sliders: [{ key: 'walls', min: 1, max: 6, step: 1, initial: 3, rebuild: true }, SPEED],
    params: ({ seed, walls, speed }, { bookHeat: { captions } }) => ({ seed, walls, speed, labels: captions }),
  }),
  longShort: define({
    icon: ChartArea,
    Effect: LongShort,
    seed: 9,
    sliders: [{ key: 'smoothness', min: 0, max: 1, step: 0.05, initial: 0.6, rebuild: true }, SPEED],
    params: ({ seed, smoothness, speed }, { longShort: { captions } }) => ({
      seed, smoothness, speed, names: RANKED.slice(0, 8).map(({ name }) => name), labels: captions,
    }),
  }),
} satisfies Displays
