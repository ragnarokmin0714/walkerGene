import {
  Activity, ArrowUpDown, BrickWall, ChartCandlestick, ChartNoAxesColumn, ChartSpline, Flame, Footprints,
  GitCompareArrows, Route, Spline, Table2, TrendingUpDown,
} from 'lucide-react'
import { Candles } from '@/effects/candles'
import { DepthWalls } from '@/effects/depth-walls'
import { DropHistogram } from '@/effects/drop-histogram'
import { FollowRibbon } from '@/effects/follow-ribbon'
import { GhostPaths } from '@/effects/ghost-paths'
import { GlowArea } from '@/effects/glow-area'
import { HeatField } from '@/effects/heat-field'
import { LagBars } from '@/effects/lag-bars'
import { LinkMatrix } from '@/effects/link-matrix'
import { PriceLadder } from '@/effects/price-ladder'
import { RandomWalker } from '@/effects/random-walker'
import { RunSteps } from '@/effects/run-steps'
import { TideGauge } from '@/effects/tide-gauge'
import { define, type Displays } from './define'

const whole = (value: number): string => Math.round(value).toLocaleString('en-US')

/** 有刻度、有數字的特效 */
export const CHARTS = {
  dropHistogram: define({
    icon: ChartNoAxesColumn,
    Effect: DropHistogram,
    seed: 9,
    sliders: [
      { key: 'bins', min: 10, max: 60, step: 5, initial: 40, rebuild: true },
      { key: 'speed', min: 0.5, max: 12, step: 0.5, initial: 2 },
    ],
    params: ({ seed, bins, speed }) => ({ seed, bins, speed, format: whole }),
  }),
  randomWalker: define({
    icon: Footprints,
    Effect: RandomWalker,
    seed: 3,
    sliders: [{ key: 'steps', min: 1, max: 60, step: 1, initial: 12 }],
    params: ({ seed, steps }) => ({ seed, speed: steps }),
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
  followRibbon: define({
    icon: Spline,
    Effect: FollowRibbon,
    seed: 9,
    sliders: [
      { key: 'lag', min: 0.2, max: 4, step: 0.1, initial: 1.8, rebuild: true },
      { key: 'speed', min: 0, max: 4, step: 0.1, initial: 1 },
    ],
    params: ({ seed, lag, speed }) => ({ seed, lag, speed }),
  }),
  tideGauge: define({
    icon: Activity,
    Effect: TideGauge,
    seed: 9,
    sliders: [
      { key: 'gain', min: 0.2, max: 3, step: 0.1, initial: 1 },
      { key: 'speed', min: 0, max: 4, step: 0.1, initial: 1 },
    ],
    params: ({ seed, gain, speed }) => ({ seed, gain, speed }),
  }),
  ghostPaths: define({
    icon: Route,
    Effect: GhostPaths,
    seed: 9,
    sliders: [
      { key: 'ghosts', min: 0, max: 80, step: 1, initial: 26, rebuild: true },
      { key: 'speed', min: 0, max: 8, step: 0.1, initial: 1 },
    ],
    params: ({ seed, ghosts, speed }) => ({ seed, ghosts, speed }),
  }),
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
  depthWalls: define({
    icon: BrickWall,
    Effect: DepthWalls,
    className: 'aspect-[3/1] h-auto',
    seed: 9,
    sliders: [
      { key: 'walls', min: 1, max: 5, step: 1, initial: 2, rebuild: true },
      { key: 'speed', min: 0, max: 4, step: 0.1, initial: 1 },
    ],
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
} satisfies Displays
