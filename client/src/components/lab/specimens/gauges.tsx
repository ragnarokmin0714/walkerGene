import {
  Cable, CalendarClock, CloudSunRain, Contrast, DraftingCompass, FolderTree, Hand, Hexagon, House, Map, Radar, Satellite,
} from 'lucide-react'
import { HexMark } from '@/components/site/HexMark'
import { AerialScan } from '@/effects/aerial-scan'
import { FileGraph } from '@/effects/file-graph'
import { HalftoneDiff } from '@/effects/halftone-diff'
import { HexRadar } from '@/effects/hex-radar'
import { HouseBuild } from '@/effects/house-build'
import { OrbitTrack } from '@/effects/orbit-track'
import { OutcomeFan } from '@/effects/outcome-fan'
import { PalmScan } from '@/effects/palm-scan'
import { SignalScope } from '@/effects/signal-scope'
import { TwoClocks } from '@/effects/two-clocks'
import { WireRing } from '@/effects/wire-ring'
import { define, PAPER, SHEET, SPEED, type Displays } from './define'
import { FILES, FOLDERS, LEDGER, LEDGER_DAYS, ledgerDay } from './samples/site'

const DRAFT = { cursor: 'Walker', project: 'HOUSE 01' }

/** 儀器與圖紙 */
export const GAUGES = {
  housePlan: define({
    icon: DraftingCompass,
    Effect: HouseBuild,
    className: 'rounded-lg',
    sliders: [SPEED],
    params: ({ speed }) => ({ part: 'plan' as const, speed, ...DRAFT }),
  }),
  houseModel: define({
    icon: House,
    Effect: HouseBuild,
    className: 'cursor-grab touch-pan-y rounded-lg active:cursor-grabbing',
    sliders: [SPEED],
    params: ({ speed }) => ({ part: 'model' as const, speed, ...DRAFT }),
  }),
  signalScope: define({
    icon: Radar,
    Effect: SignalScope,
    className: 'aspect-[1.9/1] h-auto max-h-full',
    seed: 3,
    sliders: [SPEED],
    params: ({ seed, speed }) => ({ seed, speed }),
  }),
  twoClocks: define({
    icon: CalendarClock,
    Effect: TwoClocks,
    sliders: [SPEED],
    params: ({ speed }, { twoClocks: { captions } }) => ({
      entries: LEDGER, days: LEDGER_DAYS, dayName: ledgerDay, labels: captions, speed,
    }),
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
  wireRing: define({
    icon: Cable,
    Effect: WireRing,
    sliders: [
      { key: 'wires', min: 0, max: 24, step: 1, initial: 9 },
      { key: 'pointer', min: 0, max: 360, step: 1, initial: 60 },
      SPEED,
    ],
    overlay: <HexMark className="absolute top-1/2 left-1/2 size-[16%] -translate-1/2" />,
    params: ({ wires, pointer, speed }) => ({ wires, pointer, speed }),
  }),
  palmScan: define({
    icon: Hand,
    Effect: PalmScan,
    seed: 7,
    sliders: [{ key: 'points', min: 6, max: 60, step: 1, initial: 26, rebuild: true }, SPEED],
    params: ({ seed, points, speed }) => ({ seed, points, speed, loop: true }),
  }),
  aerialScan: define({
    icon: Map,
    Effect: AerialScan,
    seed: 4,
    sliders: [
      { key: 'zoom', min: 0.8, max: 4, step: 0.1, initial: 1.5 },
      { key: 'boats', min: 0, max: 3, step: 1, initial: 3 },
      SPEED,
    ],
    params: ({ seed, zoom, boats, speed }) => ({ seed, zoom, boats, speed }),
  }),
  orbitTrack: define({
    icon: Satellite,
    Effect: OrbitTrack,
    seed: 6,
    sliders: [{ key: 'orbits', min: 3, max: 9, step: 1, initial: 7, rebuild: true }, SPEED],
    params: ({ seed, orbits, speed }) => ({ seed, rings: orbits, speed }),
  }),
  fileGraph: define({
    icon: FolderTree,
    Effect: FileGraph,
    className: 'rounded-lg bg-paper',
    seed: 8,
    sliders: [{ key: 'links', min: 1176, max: 3176, step: 100, initial: 1676, rebuild: true }, SPEED],
    params: ({ seed, links, speed }, { fileGraph: { captions } }) => ({
      seed, links, speed, names: FOLDERS, hub: 'WALKERGENE', files: FILES, zoom: captions.zoom,
    }),
  }),
  halftoneDiff: define({
    icon: Contrast,
    Effect: HalftoneDiff,
    frame: PAPER,
    seed: 5,
    sliders: [
      { key: 'shift', min: 0, max: 1, step: 0.05, initial: 0.5 },
      SPEED,
    ],
    params: ({ seed, shift, speed }, { halftoneDiff: { captions } }) => ({
      seed, shift, speed, labels: captions,
    }),
  }),
  outcomeFan: define({
    icon: CloudSunRain,
    Effect: OutcomeFan,
    frame: SHEET,
    seed: 9,
    sliders: [{ key: 'nodes', min: 80, max: 420, step: 10, initial: 260, rebuild: true }, SPEED],
    params: ({ seed, nodes, speed }, { outcomeFan: { captions: { hub, links, outcomes, clues } } }) => ({
      seed, nodes, speed, hub, links, outcomes: Object.values(outcomes), names: Object.values(clues),
    }),
  }),
} satisfies Displays
