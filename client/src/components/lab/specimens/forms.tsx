import {
  Atom, AudioLines, Boxes, BrainCircuit, Compass, Dna, Donut, Droplets, Earth, Fan, Flower2, Landmark, LoaderPinwheel, Orbit, Ribbon,
  Shapes, Share2, Shuffle, Sparkles, SunDim, Target, Waves, Wind,
} from 'lucide-react'
import { CodeBall } from '@/effects/code-ball'
import { CompassStar } from '@/effects/compass-star'
import { ContourCloud } from '@/effects/contour-cloud'
import { DriftDashes } from '@/effects/drift-dashes'
import { EchoLines } from '@/effects/echo-lines'
import { Engraving } from '@/effects/engraving'
import { FiberBloom } from '@/effects/fiber-bloom'
import { FiberTorus } from '@/effects/fiber-torus'
import { FlowLines } from '@/effects/flow-lines'
import { InkSmoke } from '@/effects/ink-smoke'
import { LineFigures } from '@/effects/line-figures'
import { Metaballs } from '@/effects/metaballs'
import { NeuralSphere } from '@/effects/neural-sphere'
import { OrbitGlobe } from '@/effects/orbit-globe'
import { OrbitNebula } from '@/effects/orbit-nebula'
import { PaperWheel } from '@/effects/paper-wheel'
import { PhaseFan } from '@/effects/phase-fan'
import { PinchRibbon } from '@/effects/pinch-ribbon'
import { SatelliteShell } from '@/effects/satellite-shell'
import { SharedStars } from '@/effects/shared-stars'
import { SparkFlight } from '@/effects/spark-flight'
import { StrandSwarm } from '@/effects/strand-swarm'
import { TwistStrands } from '@/effects/twist-strands'
import { hueToRgb } from '@/lib/color'
import { define, PAPER, SHEET, SPEED, type Displays } from './define'
import { fibersOf, STARS } from './samples/projects'
import { CITIES, CODE } from './samples/site'

const SIGNALS = ['#62aef7', '#5bea9d', '#ff4358', '#f7e84a']
const NODES = Array.from({ length: 10 }, (_, i) => String(i + 1).padStart(2, '0'))

/** 球與粒子 */
export const FORMS = {
  orbitGlobe: define({
    icon: Orbit,
    Effect: OrbitGlobe,
    className: 'touch-pan-y',
    seed: 5,
    sliders: [{ key: 'nodes', min: 3, max: 9, step: 1, initial: 7, rebuild: true }],
    params: ({ seed, nodes = 7 }) => ({
      seed,
      hubs: Array.from({ length: nodes }, (_, i) => ({ id: String(i), label: '', filled: i % 2 === 0 })),
      labelFrom: nodes,
    }),
  }),
  metaballs: define({
    icon: Droplets,
    Effect: Metaballs,
    seed: 9,
    sliders: [
      { key: 'balls', min: 3, max: 8, step: 1, initial: 7, rebuild: true },
      { key: 'hue', min: 0, max: 360, step: 1, initial: 315 },
      SPEED,
    ],
    params: ({ seed, balls, hue = 315, speed }) => ({ seed, count: balls, color: hueToRgb(hue), speed }),
  }),
  neuralSphere: define({
    icon: BrainCircuit,
    Effect: NeuralSphere,
    seed: 5,
    sliders: [{ key: 'nodes', min: 100, max: 2000, step: 50, initial: 1250, rebuild: true }],
    params: ({ seed, nodes }) => ({ seed, nodes, cables: { colors: SIGNALS } }),
  }),
  strandSwarm: define({
    icon: Atom,
    Effect: StrandSwarm,
    seed: 21,
    sliders: [
      { key: 'lines', min: 10, max: 180, step: 2, initial: 118, rebuild: true },
      { key: 'dust', min: 2000, max: 40000, step: 2000, initial: 26000, rebuild: true },
      SPEED,
    ],
    params: ({ seed, lines, dust, speed }) => ({ seed, curves: lines, dust, speed, nodes: NODES }),
  }),
  satelliteShell: define({
    icon: Earth,
    Effect: SatelliteShell,
    sliders: [
      { key: 'speed', min: 0, max: 600, step: 10, initial: 110 },
      { key: 'spin', min: 0, max: 60, step: 1, initial: 13 },
      { key: 'tilt', min: -60, max: 60, step: 1, initial: 24 },
    ],
    params: ({ speed, spin, tilt }, { satelliteShell: { captions } }) => ({
      speed,
      spin,
      tilt,
      cities: CITIES.map(([key, latitude, longitude]) => ({ name: captions[key], latitude, longitude })),
      station: captions.station,
    }),
  }),
  flowLines: define({
    icon: Waves,
    Effect: FlowLines,
    seed: 9,
    sliders: [
      { key: 'lines', min: 8, max: 80, step: 1, initial: 46, rebuild: true },
      { key: 'motes', min: 0, max: 120, step: 1, initial: 34, rebuild: true },
    ],
    params: ({ seed, lines, motes }) => ({ seed, lines, motes }),
  }),
  twistStrands: define({
    icon: Dna,
    Effect: TwistStrands,
    sliders: [{ key: 'lines', min: 2, max: 40, step: 1, initial: 12 }, SPEED],
    params: ({ lines, speed }) => ({ strands: lines, speed }),
  }),
  lineFigures: define({
    icon: Shapes,
    Effect: LineFigures,
    seed: 21,
    sliders: [SPEED],
    params: ({ seed, speed }) => ({ seed, speed }),
  }),
  compassStar: define({
    icon: Compass,
    Effect: CompassStar,
    sliders: [{ key: 'spikes', min: 3, max: 8, step: 1, initial: 4 }, SPEED],
    params: ({ spikes, speed }) => ({ points: spikes, speed }),
  }),
  contourCloud: define({
    icon: Target,
    Effect: ContourCloud,
    seed: 7,
    sliders: [
      { key: 'points', min: 60, max: 1500, step: 20, initial: 420, rebuild: true },
      { key: 'rings', min: 1, max: 20, step: 1, initial: 8, rebuild: true },
    ],
    params: ({ seed, points, rings }) => ({ seed, points, rings }),
  }),
  sparkFlight: define({
    icon: Sparkles,
    Effect: SparkFlight,
    className: 'aspect-[3/2] h-auto',
    seed: 9,
    sliders: [
      { key: 'targets', min: 2, max: 12, step: 1, initial: 8, rebuild: true },
      { key: 'volley', min: 1, max: 8, step: 1, initial: 4 },
      { key: 'speed', min: 0, max: 6, step: 0.1, initial: 1 },
    ],
    params: ({ seed, targets, volley, speed }) => ({ seed, targets, volley, speed }),
  }),
  inkSmoke: define({
    icon: Wind,
    Effect: InkSmoke,
    seed: 48,
    sliders: [
      { key: 'hue', min: 0, max: 360, step: 1, initial: 205 },
      { key: 'density', min: 0.2, max: 2, step: 0.1, initial: 1 },
      SPEED,
    ],
    params: ({ seed, hue = 205, density, speed }) => ({ seed, color: hueToRgb(hue), density, speed }),
  }),
  echoLines: define({
    icon: AudioLines,
    Effect: EchoLines,
    sliders: [{ key: 'echoes', min: 0, max: 8, step: 1, initial: 5 }, SPEED],
    params: ({ echoes, speed }) => ({ echoes, speed, inset: 10 }),
  }),
  pinchRibbon: define({
    icon: Ribbon,
    Effect: PinchRibbon,
    className: 'aspect-[5/3] h-auto',
    sliders: [
      { key: 'pinches', min: 0, max: 6, step: 1, initial: 1 },
      { key: 'sway', min: 0, max: 3, step: 0.1, initial: 1 },
      { key: 'speed', min: 0, max: 12, step: 0.5, initial: 2 },
    ],
    params: ({ pinches, sway, speed }) => ({ pinches, sway, speed }),
  }),
  phaseFan: define({
    icon: Fan,
    Effect: PhaseFan,
    sliders: [
      { key: 'spread', min: 0.2, max: 1, step: 0.05, initial: 1 },
      { key: 'speed', min: 0, max: 8, step: 0.1, initial: 1 },
    ],
    params: ({ spread, speed }) => ({ spread, speed }),
  }),
  fiberBloom: define({
    icon: Flower2,
    Effect: FiberBloom,
    seed: 5,
    sliders: [
      { key: 'petals', min: 3, max: 9, step: 1, initial: 5 },
      { key: 'lines', min: 500, max: 12000, step: 500, initial: 6000, rebuild: true },
      { key: 'probes', min: 0, max: 12, step: 1, initial: 10, rebuild: true },
      SPEED,
    ],
    params: ({ seed, petals, lines, probes, speed }) => ({ seed, petals, lines, probes, speed }),
  }),
  orbitNebula: define({
    icon: SunDim,
    Effect: OrbitNebula,
    seed: 5,
    sliders: [
      { key: 'orbits', min: 0, max: 14, step: 1, initial: 8, rebuild: true },
      { key: 'dust', min: 1000, max: 40000, step: 1000, initial: 26000, rebuild: true },
      { key: 'probes', min: 0, max: 12, step: 1, initial: 10, rebuild: true },
      SPEED,
    ],
    params: ({ seed, orbits, dust, probes, speed }) => ({ seed, orbits, dust, probes, speed }),
  }),
  paperWheel: define({
    icon: LoaderPinwheel,
    Effect: PaperWheel,
    frame: PAPER,
    seed: 5,
    sliders: [
      { key: 'lines', min: 0, max: 320, step: 10, initial: 260, rebuild: true },
      { key: 'walkers', min: 0, max: 20, step: 1, initial: 14 },
      SPEED,
    ],
    params: ({ seed, lines, walkers, speed }) => ({ seed, lines, walkers, words: CODE, speed }),
  }),
  driftDashes: define({
    icon: Shuffle,
    Effect: DriftDashes,
    frame: PAPER,
    seed: 5,
    sliders: [
      { key: 'count', min: 100, max: 1600, step: 50, initial: 700, rebuild: true },
      SPEED,
    ],
    params: ({ seed, count, speed }, { driftDashes: { captions: { drift, sort, back } } }) => ({
      seed, count, speed, steps: [drift, sort, back] as const,
    }),
  }),
  fiberTorus: define({
    icon: Donut,
    Effect: FiberTorus,
    seed: 5,
    sliders: [{ key: 'tilt', min: -60, max: 60, step: 1, initial: 12 }, SPEED],
    params: ({ seed, tilt, speed }, { fiberTorus: { captions } }) => ({
      seed, tilt, speed, groups: fibersOf(captions.lines),
    }),
  }),
  sharedStars: define({
    icon: Share2,
    Effect: SharedStars,
    seed: 5,
    sliders: [SPEED],
    params: ({ seed, speed }, { sharedStars: { captions } }) => ({ seed, speed, stars: STARS, labels: captions }),
  }),
  codeBall: define({
    icon: Boxes,
    Effect: CodeBall,
    frame: SHEET,
    seed: 9,
    sliders: [{ key: 'nodes', min: 800, max: 8000, step: 100, initial: 5000, rebuild: true }, SPEED],
    params: ({ seed, nodes, speed }, { codeBall: { captions } }) => ({
      seed, nodes, speed, labels: { kinds: Object.values(captions.kinds), groups: captions.groups },
    }),
  }),
  engraving: define({
    icon: Landmark,
    Effect: Engraving,
    className: 'rounded-lg',
    seed: 9,
    sliders: [
      { key: 'light', min: -1, max: 1, step: 0.1, initial: -0.5 },
      { key: 'density', min: 0.6, max: 1.6, step: 0.1, initial: 1 },
      SPEED,
    ],
    params: ({ seed, light, density, speed }) => ({ seed, light, density, speed }),
  }),
} satisfies Displays
