import {
  AudioLines, BatteryCharging, BrainCircuit, Cable, Droplets, Fan, Grid3x3, Hash, Hexagon, Keyboard,
  LayoutGrid, Orbit, RectangleEllipsis, Ribbon, Sparkles, Target, Waves,
} from 'lucide-react'
import { HexMark } from '@/components/site/HexMark'
import { ChargeBar } from '@/effects/charge-bar'
import { ContourCloud } from '@/effects/contour-cloud'
import { EchoLines } from '@/effects/echo-lines'
import { FlowLines } from '@/effects/flow-lines'
import { HexRadar } from '@/effects/hex-radar'
import { LedSign } from '@/effects/led-sign'
import { Metaballs } from '@/effects/metaballs'
import { NeuralSphere } from '@/effects/neural-sphere'
import { OrbitGlobe } from '@/effects/orbit-globe'
import { PhaseFan } from '@/effects/phase-fan'
import { PinchRibbon } from '@/effects/pinch-ribbon'
import { PixelNumber } from '@/effects/pixel-number'
import { RollingNumber } from '@/effects/rolling-number'
import { SignalGrid } from '@/effects/signal-grid'
import { SparkFlight } from '@/effects/spark-flight'
import { Typewriter } from '@/effects/typewriter'
import { WireRing } from '@/effects/wire-ring'
import { hueToRgb } from '@/lib/color'
import { define, type Displays } from './define'

const whole = (value: number): string => Math.round(value).toLocaleString('en-US')
const SIGNALS = ['#62aef7', '#5bea9d', '#ff4358', '#f7e84a']
/** 充能條的四條：各充到進度的幾成 */
const CHARGES = [[1, '#5bea9d'], [0.8, '#a9d8f5'], [0.6, '#f0d633'], [0.4, '#ff8a5b']] as const

/** 圖形、文字與介面零件 */
export const SHAPES = {
  orbitGlobe: define({
    icon: Orbit,
    Effect: OrbitGlobe,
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
      { key: 'speed', min: 0, max: 4, step: 0.1, initial: 1 },
    ],
    params: ({ seed, balls, hue = 315, speed }) => ({ seed, count: balls, color: hueToRgb(hue), speed }),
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
  neuralSphere: define({
    icon: BrainCircuit,
    Effect: NeuralSphere,
    seed: 5,
    sliders: [{ key: 'nodes', min: 100, max: 2000, step: 50, initial: 1250, rebuild: true }],
    params: ({ seed, nodes }) => ({ seed, nodes, cables: { colors: SIGNALS } }),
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
  phaseFan: define({
    icon: Fan,
    Effect: PhaseFan,
    sliders: [
      { key: 'spread', min: 0.2, max: 1, step: 0.05, initial: 1 },
      { key: 'speed', min: 0, max: 8, step: 0.1, initial: 1 },
    ],
    params: ({ spread, speed }) => ({ spread, speed }),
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
  echoLines: define({
    icon: AudioLines,
    Effect: EchoLines,
    sliders: [
      { key: 'echoes', min: 0, max: 8, step: 1, initial: 5 },
      { key: 'speed', min: 0, max: 4, step: 0.1, initial: 1 },
    ],
    params: ({ echoes, speed }) => ({ echoes, speed, inset: 10 }),
  }),
  wireRing: define({
    icon: Cable,
    Effect: WireRing,
    sliders: [
      { key: 'wires', min: 0, max: 24, step: 1, initial: 9 },
      { key: 'pointer', min: 0, max: 360, step: 1, initial: 60 },
      { key: 'speed', min: 0, max: 4, step: 0.1, initial: 1 },
    ],
    overlay: <HexMark className="absolute top-1/2 left-1/2 size-[16%] -translate-1/2" />,
    params: ({ wires, pointer, speed }) => ({ wires, pointer, speed }),
  }),
  hexRadar: define({
    icon: Hexagon,
    Effect: HexRadar,
    sliders: [
      { key: 'sway', min: 0, max: 4, step: 0.1, initial: 1 },
      { key: 'speed', min: 0, max: 6, step: 0.1, initial: 1 },
    ],
    params: ({ sway, speed }) => ({ sway, speed }),
  }),
  signalGrid: define({
    icon: LayoutGrid,
    Effect: SignalGrid,
    className: 'aspect-[2/1] h-auto',
    seed: 9,
    sliders: [
      { key: 'rows', min: 2, max: 12, step: 1, initial: 6, rebuild: true },
      { key: 'columns', min: 8, max: 48, step: 1, initial: 23, rebuild: true },
      { key: 'speed', min: 0, max: 8, step: 0.1, initial: 1 },
    ],
    params: ({ seed, rows, columns, speed }) => ({ seed, rows, columns, speed }),
  }),
  chargeBar: define({
    icon: BatteryCharging,
    Effect: ChargeBar,
    className: 'h-56',
    sliders: [
      { key: 'level', min: 0, max: 100, step: 1, initial: 72 },
      { key: 'speed', min: 0, max: 4, step: 0.1, initial: 1 },
    ],
    params: ({ level = 72, speed }) => ({
      bars: CHARGES.map(([share, color]) => ({ value: level / 100 * share, color })),
      speed,
    }),
  }),
  typewriter: define({
    icon: Keyboard,
    Effect: Typewriter,
    className: 'h-80',
    sliders: [
      { key: 'cps', min: 2, max: 60, step: 1, initial: 14 },
      { key: 'hue', min: 0, max: 360, step: 1, initial: 147 },
    ],
    params: ({ cps, hue = 147 }, text) => ({
      // 打出來的就是這件展品自己的說明，一句一段
      lines: text.split(/(?<=[。.]) ?/).filter(Boolean),
      speed: cps,
      color: `hsl(${hue} 80% 64%)`,
    }),
  }),
  rollingNumber: define({
    icon: Hash,
    Effect: RollingNumber,
    className: 'h-40',
    sliders: [
      { key: 'value', min: 0, max: 999999, step: 1, initial: 219221 },
      { key: 'pace', min: 0, max: 20, step: 1, initial: 2 },
    ],
    params: ({ value = 0, pace }) => ({ value, pace, format: whole }),
  }),
  pixelNumber: define({
    icon: Grid3x3,
    Effect: PixelNumber,
    className: 'aspect-[4.1/1] h-auto',
    sliders: [{ key: 'value', min: 0, max: 999999, step: 1, initial: 219221 }],
    params: ({ value = 0 }) => ({ value, format: whole, maxScale: 12 }),
  }),
  ledSign: define({
    icon: RectangleEllipsis,
    Effect: LedSign,
    className: 'h-32',
    sliders: [
      { key: 'lamps', min: 14, max: 48, step: 1, initial: 24 },
      { key: 'hue', min: 0, max: 360, step: 1, initial: 42 },
      { key: 'speed', min: 0, max: 120, step: 1, initial: 28 },
    ],
    // 看板上播的就是這件展品自己的說明
    params: ({ lamps, hue = 42, speed }, text) => ({
      segments: [{ text, color: `hsl(${hue} 100% 60%)` }],
      rows: lamps,
      speed,
    }),
  }),
} satisfies Displays
