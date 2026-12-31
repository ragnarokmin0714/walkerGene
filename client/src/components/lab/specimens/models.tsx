import {
  AudioWaveform, ChartNoAxesColumn, CloudLightning, Copy, Cylinder, DoorOpen, Filter, Footprints, Funnel, Grid3x3, Link2, Magnet,
  MessagesSquare, Mountain, MountainSnow, Network, Newspaper, Route, Ruler, Scaling, ScanSearch, Sigma, Signpost, Split,
  TableProperties, Trophy, Umbrella, Waypoints, Zap,
} from 'lucide-react'
import { BanditLanes } from '@/effects/bandit-lanes'
import { BeliefField } from '@/effects/belief-field'
import { CapitalTree } from '@/effects/capital-tree'
import { CrowdLattice } from '@/effects/crowd-lattice'
import { DropHistogram } from '@/effects/drop-histogram'
import { EdgeChains } from '@/effects/edge-chains'
import { ExitGates } from '@/effects/exit-gates'
import { FitSurface } from '@/effects/fit-surface'
import { FlowBuckets } from '@/effects/flow-buckets'
import { ForecastRace } from '@/effects/forecast-race'
import { FormulaTree } from '@/effects/formula-tree'
import { GhostPaths } from '@/effects/ghost-paths'
import { HonestBand } from '@/effects/honest-band'
import { JumpFinder } from '@/effects/jump-finder'
import { LeadRing } from '@/effects/lead-ring'
import { LookAlikes } from '@/effects/look-alikes'
import { NewsBend } from '@/effects/news-bend'
import { NoiseSpectrum } from '@/effects/noise-spectrum'
import { PairSweep } from '@/effects/pair-sweep'
import { ParticleFilter } from '@/effects/particle-filter'
import { PayoffMatrix } from '@/effects/payoff-matrix'
import { PosteriorFan } from '@/effects/posterior-fan'
import { RandomWalker } from '@/effects/random-walker'
import { ReturnSurface } from '@/effects/return-surface'
import { SignalSieve } from '@/effects/signal-sieve'
import { StrikePaths } from '@/effects/strike-paths'
import { TailCloud } from '@/effects/tail-cloud'
import { TrustCurve } from '@/effects/trust-curve'
import { WaveletMap } from '@/effects/wavelet-map'
import { whole } from '@/lib/number'
import { define, SHEET, SPEED, type Displays } from './define'
import { RANKED } from './samples/market'

/** 尾巴厚度的滑桿往右是越厚；特效的參數相反，2 最厚 */
const THINNEST = 16

/** 統計模型 */
export const MODELS = {
  posteriorFan: define({
    icon: Umbrella,
    Effect: PosteriorFan,
    seed: 11,
    sliders: [
      { key: 'smoothness', min: 4, max: 20, step: 1, initial: 8, rebuild: true },
      { key: 'noise', min: 0.15, max: 0.5, step: 0.01, initial: 0.28, rebuild: true },
      { key: 'ghosts', min: 0, max: 40, step: 1, initial: 14, rebuild: true },
      SPEED,
    ],
    params: ({ seed, smoothness, noise, ghosts, speed }, { posteriorFan: { captions } }) => ({
      seed, smoothness, noise, ghosts, speed, labels: captions,
    }),
  }),
  particleFilter: define({
    icon: Funnel,
    Effect: ParticleFilter,
    seed: 11,
    sliders: [
      { key: 'points', min: 60, max: 900, step: 20, initial: 420, rebuild: true },
      { key: 'sway', min: 0.1, max: 0.6, step: 0.05, initial: 0.3, rebuild: true },
      SPEED,
    ],
    params: ({ seed, points, sway, speed }, { particleFilter: { captions } }) => ({
      seed, points, sway, speed, labels: captions,
    }),
  }),
  jumpFinder: define({
    icon: Zap,
    Effect: JumpFinder,
    seed: 11,
    sliders: [{ key: 'jumps', min: 0.01, max: 0.2, step: 0.01, initial: 0.06, rebuild: true }, SPEED],
    params: ({ seed, jumps, speed }, { jumpFinder: { captions } }) => ({
      seed, chance: jumps, speed, labels: captions,
    }),
  }),
  crowdLattice: define({
    icon: Magnet,
    Effect: CrowdLattice,
    seed: 11,
    sliders: [{ key: 'heat', min: 0.7, max: 1.4, step: 0.01, initial: 1.03, rebuild: true }, SPEED],
    params: ({ seed, heat, speed }, { crowdLattice: { captions } }) => ({ seed, heat, speed, labels: captions }),
  }),
  fitSurface: define({
    icon: Mountain,
    Effect: FitSurface,
    seed: 11,
    sliders: [{ key: 'noise', min: 0, max: 0.01, step: 0.0002, initial: 0.0018, rebuild: true }, SPEED],
    params: ({ seed, noise, speed }, { fitSurface: { captions } }) => ({
      seed,
      noise,
      speed,
      labels: {
        surface: captions.surface,
        error: [captions.before, captions.after] as const,
        dials: [captions.short, captions.long, captions.swing, captions.skew] as const,
      },
    }),
  }),
  noiseSpectrum: define({
    icon: AudioWaveform,
    Effect: NoiseSpectrum,
    seed: 11,
    sliders: [{ key: 'groups', min: 1, max: 8, step: 1, initial: 4, rebuild: true }, SPEED],
    params: ({ seed, groups, speed }, { noiseSpectrum: { captions } }) => ({ seed, groups, speed, labels: captions }),
  }),
  tailCloud: define({
    icon: CloudLightning,
    Effect: TailCloud,
    seed: 11,
    sliders: [
      { key: 'link', min: -0.8, max: 0.9, step: 0.05, initial: 0.5, rebuild: true },
      { key: 'tail', min: 1, max: 14, step: 1, initial: 13, rebuild: true },
      SPEED,
    ],
    params: ({ seed, link, tail = 13, speed }, { tailCloud: { captions } }) => ({
      seed,
      link,
      tail: THINNEST - tail,
      speed,
      labels: {
        pair: 'A × B',
        crash: captions.crash,
        curve: captions.curve,
        counts: captions.counts,
        bars: [captions.seen, captions.fat, captions.bell] as const,
      },
    }),
  }),
  banditLanes: define({
    icon: Signpost,
    Effect: BanditLanes,
    seed: 11,
    sliders: [SPEED],
    params: ({ seed, speed }, { banditLanes: { captions } }) => ({
      seed,
      speed,
      labels: {
        guesses: captions.guesses,
        share: captions.share,
        regret: captions.regret,
        rules: [captions.random, captions.bound, captions.learning, captions.mostly] as const,
      },
    }),
  }),
  flowBuckets: define({
    icon: Cylinder,
    Effect: FlowBuckets,
    seed: 11,
    sliders: [{ key: 'lean', min: 0.6, max: 0.98, step: 0.02, initial: 0.86, rebuild: true }, SPEED],
    params: ({ seed, lean, speed }, { flowBuckets: { captions } }) => ({ seed, lean, speed, labels: captions }),
  }),
  capitalTree: define({
    icon: Network,
    Effect: CapitalTree,
    seed: 11,
    sliders: [SPEED],
    params: ({ seed, speed }, { capitalTree: { captions } }) => ({
      seed, speed, labels: { ...captions, groups: ['A', 'B', 'C', 'D'] as const },
    }),
  }),
  randomWalker: define({
    icon: Footprints,
    Effect: RandomWalker,
    seed: 3,
    sliders: [{ key: 'steps', min: 1, max: 60, step: 1, initial: 12 }],
    params: ({ seed, steps }) => ({ seed, speed: steps }),
  }),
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
  waveletMap: define({
    icon: ScanSearch,
    Effect: WaveletMap,
    seed: 9,
    sliders: [
      { key: 'noise', min: 0.1, max: 1, step: 0.05, initial: 0.45, rebuild: true },
      SPEED,
    ],
    params: ({ seed, noise, speed }, { waveletMap: { captions } }) => ({
      seed, noise, speed, labels: captions,
    }),
  }),
  lookAlikes: define({
    icon: Copy,
    Effect: LookAlikes,
    seed: 9,
    sliders: [
      { key: 'count', min: 3, max: 16, step: 1, initial: 8, rebuild: true },
      SPEED,
    ],
    params: ({ seed, count, speed }, { lookAlikes: { captions } }) => ({
      seed, count, speed, labels: captions,
    }),
  }),
  signalSieve: define({
    icon: Filter,
    Effect: SignalSieve,
    seed: 9,
    sliders: [
      { key: 'gain', min: 1, max: 6, step: 0.1, initial: 3.5, rebuild: true },
      SPEED,
    ],
    params: ({ seed, gain, speed }, { signalSieve: { captions } }) => ({
      seed, gain, speed, labels: captions,
    }),
  }),
  formulaTree: define({
    icon: Sigma,
    Effect: FormulaTree,
    seed: 9,
    sliders: [
      { key: 'link', min: 0, max: 0.6, step: 0.05, initial: 0.25, rebuild: true },
      SPEED,
    ],
    params: ({ seed, link, speed }, { formulaTree: { captions } }) => ({
      seed, link, speed, labels: captions,
    }),
  }),
  leadRing: define({
    icon: Waypoints,
    Effect: LeadRing,
    seed: 9,
    sliders: [
      { key: 'link', min: 0, max: 0.9, step: 0.05, initial: 0.45, rebuild: true },
      { key: 'lead', min: 0, max: 0.6, step: 0.05, initial: 0, rebuild: true },
      SPEED,
    ],
    params: ({ seed, link, lead, speed }, { leadRing: { captions } }) => ({
      seed, link, lead, speed, labels: captions,
    }),
  }),
  forecastRace: define({
    icon: Trophy,
    Effect: ForecastRace,
    seed: 9,
    sliders: [
      { key: 'lean', min: 0, max: 1, step: 0.05, initial: 0, rebuild: true },
      SPEED,
    ],
    params: ({ seed, lean, speed }, { forecastRace: { captions: { title, miss, same, mean, trend, drift } } }) => ({
      seed, lean, speed, labels: { title, miss, methods: [same, mean, trend, drift] as const },
    }),
  }),
  honestBand: define({
    icon: Scaling,
    Effect: HonestBand,
    seed: 9,
    sliders: [
      { key: 'level', min: 0.5, max: 0.98, step: 0.01, initial: 0.9, rebuild: true },
      SPEED,
    ],
    params: ({ seed, level, speed }, { honestBand: { captions } }) => ({
      seed, level, speed, labels: captions,
    }),
  }),
  edgeChains: define({
    icon: Link2,
    Effect: EdgeChains,
    seed: 9,
    sliders: [
      { key: 'edge', min: -0.3, max: 0.5, step: 0.02, initial: 0.1, rebuild: true },
      SPEED,
    ],
    params: ({ seed, edge, speed }, { edgeChains: { captions } }) => ({
      seed, edge, speed, labels: captions,
    }),
  }),
  exitGates: define({
    icon: DoorOpen,
    Effect: ExitGates,
    seed: 9,
    sliders: [
      { key: 'reach', min: 6, max: 34, step: 1, initial: 18, rebuild: true },
      { key: 'lean', min: -1, max: 1, step: 0.05, initial: 0, rebuild: true },
      SPEED,
    ],
    params: ({ seed, reach, lean, speed }, { exitGates: { captions } }) => ({
      seed, reach, lean, speed, labels: captions,
    }),
  }),
  payoffMatrix: define({
    icon: Grid3x3,
    Effect: PayoffMatrix,
    seed: 9,
    sliders: [{ key: 'sway', min: 0.2, max: 3, step: 0.1, initial: 1 }, SPEED],
    params: ({ seed, sway, speed }, { payoffMatrix: { captions } }) => ({
      seed, sway, speed, names: RANKED.slice(0, 4).map(({ name }) => name), labels: captions,
    }),
  }),
  pairSweep: define({
    icon: TableProperties,
    Effect: PairSweep,
    seed: 9,
    sliders: [{ key: 'fee', min: 0, max: 1, step: 0.05, initial: 0.1, rebuild: true }, SPEED],
    params: ({ seed, fee, speed }, { pairSweep: { captions } }) => ({ seed, fee, speed, labels: captions }),
  }),
  newsBend: define({
    icon: Newspaper,
    Effect: NewsBend,
    seed: 9,
    sliders: [{ key: 'spread', min: 0.3, max: 2, step: 0.1, initial: 1 }, SPEED],
    params: ({ seed, spread, speed }, { newsBend: { captions } }) => ({ seed, spread, speed, labels: captions }),
  }),
  strikePaths: define({
    icon: Split,
    Effect: StrikePaths,
    frame: SHEET,
    seed: 9,
    sliders: [
      { key: 'spread', min: 0.4, max: 2, step: 0.1, initial: 1 },
      { key: 'gap', min: -1.5, max: 1.5, step: 0.1, initial: 0 },
      SPEED,
    ],
    params: ({ seed, spread, gap, speed }, { strikePaths: { captions } }) => ({ seed, spread, gap, speed, labels: captions }),
  }),
  trustCurve: define({
    icon: Ruler,
    Effect: TrustCurve,
    frame: SHEET,
    seed: 9,
    sliders: [{ key: 'boast', min: -1, max: 1, step: 0.05, initial: 0.4, rebuild: true }, SPEED],
    params: ({ seed, boast, speed }, { trustCurve: { captions: { missed, apart, hard, ...labels } } }) => ({
      seed, lean: boast, speed, labels: { ...labels, parts: [missed, apart, hard] as const },
    }),
  }),
  beliefField: define({
    icon: MessagesSquare,
    Effect: BeliefField,
    frame: SHEET,
    seed: 9,
    sliders: [{ key: 'open', min: 0.1, max: 2, step: 0.05, initial: 0.7, rebuild: true }, SPEED],
    params: ({ seed, open, speed }, { beliefField: { captions } }) => ({
      seed, reach: open, speed, labels: {
        belief: captions.belief, round: captions.round, sides: [captions.no, captions.yes] as const,
        news: [[captions.bad1, captions.bad2], [captions.good1, captions.good2]] as const,
      },
    }),
  }),
  returnSurface: define({
    icon: MountainSnow,
    Effect: ReturnSurface,
    frame: SHEET,
    seed: 16,
    sliders: [{ key: 'fee', min: 0, max: 0.3, step: 0.01, initial: 0.05 }, SPEED],
    // 滑桿是百分之幾，特效要的是萬分之幾
    params: ({ seed, fee = 0, speed }, { returnSurface: { captions } }) => ({ seed, fee: fee * 100, speed, labels: captions }),
  }),
} satisfies Displays
