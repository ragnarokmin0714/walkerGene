import {
  AppWindow, BatteryCharging, BellRing, Bot, CircleGauge, Database, GalleryThumbnails, Gauge, GitBranch, Grid3x3, Hash, Keyboard,
  LayoutDashboard, LayoutGrid, ListChecks, RectangleEllipsis, Soup, Spade, Split, SquareTerminal, Workflow,
} from 'lucide-react'
import { AlertStack } from '@/effects/alert-stack'
import { AppWipe } from '@/effects/app-wipe'
import { ArcGauge } from '@/effects/arc-gauge'
import { BranchGraph } from '@/effects/branch-graph'
import { CardFlight } from '@/effects/card-flight'
import { CardLinks } from '@/effects/card-links'
import { ChargeBar } from '@/effects/charge-bar'
import { ClassDiagram } from '@/effects/class-diagram'
import { fill } from '@/effects/core/text'
import { DeployOrder } from '@/effects/deploy-order'
import { LedSign } from '@/effects/led-sign'
import { LiveTiles } from '@/effects/live-tiles'
import { PixelNumber } from '@/effects/pixel-number'
import { QuerySteps } from '@/effects/query-steps'
import { RobotParade } from '@/effects/robot-parade'
import { RollingNumber } from '@/effects/rolling-number'
import { SignalGrid } from '@/effects/signal-grid'
import { SortingBowl } from '@/effects/sorting-bowl'
import { TaskRouter } from '@/effects/task-router'
import { TerminalFarm } from '@/effects/terminal-farm'
import { TickDial } from '@/effects/tick-dial'
import { Typewriter } from '@/effects/typewriter'
import { COMMIT_DIAL } from '@/lib/commit-dial'
import { monthDay } from '@/lib/date'
import { whole } from '@/lib/number'
import { define, PAPER, SPEED, type Displays } from './define'
import {
  ANSWER, CARDS, CODE, COMMITS, LANGUAGES, NEWS, QUESTION, RUST_SHARE, STEPS, TARGETS, TASKS, TESTED, TYPES,
} from './samples/site'

/** 充能條的四條：各充到進度的幾成 */
const CHARGES = [[1, '#5bea9d'], [0.8, '#a9d8f5'], [0.6, '#f0d633'], [0.4, '#ff8a5b']] as const

/** 介面零件 */
export const PARTS = {
  typewriter: define({
    icon: Keyboard,
    Effect: Typewriter,
    className: 'h-80',
    sliders: [
      { key: 'cps', min: 2, max: 60, step: 1, initial: 14 },
      { key: 'hue', min: 0, max: 360, step: 1, initial: 147 },
    ],
    params: ({ cps, hue = 147 }, { typewriter: { text } }) => ({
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
    params: ({ lamps, hue = 42, speed }, { ledSign: { text } }) => ({
      segments: [{ text, color: `hsl(${hue} 100% 60%)` }],
      rows: lamps,
      speed,
    }),
  }),
  alertStack: define({
    icon: BellRing,
    Effect: AlertStack,
    sliders: [SPEED],
    params: ({ speed }, { alertStack: { captions } }) => ({
      alerts: NEWS.map(({ title, tests, commits, last, color }) => ({
        title,
        note: tests ? fill(captions.tests, { count: tests }) : fill(captions.commits, { count: commits }),
        stamp: monthDay(last),
        color,
      })),
      speed,
    }),
  }),
  chargeBar: define({
    icon: BatteryCharging,
    Effect: ChargeBar,
    className: 'h-56',
    sliders: [{ key: 'level', min: 0, max: 100, step: 1, initial: 72 }, SPEED],
    params: ({ level = 72, speed }) => ({
      bars: CHARGES.map(([share, color]) => ({ value: level / 100 * share, color })),
      speed,
    }),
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
  tickDial: define({
    icon: CircleGauge,
    Effect: TickDial,
    frame: PAPER,
    sliders: [SPEED],
    params: ({ speed }, { tickDial: { captions } }) => ({ groups: COMMIT_DIAL, speed, labels: captions }),
  }),
  liveTiles: define({
    icon: LayoutDashboard,
    Effect: LiveTiles,
    frame: PAPER,
    seed: 8,
    sliders: [SPEED],
    params: ({ seed, speed }, { liveTiles: { captions: { ask, review, chat, scan, reply, flow } } }) => ({
      seed, speed, names: [ask, review, chat, scan, reply, flow],
    }),
  }),
  cardLinks: define({
    icon: Spade,
    Effect: CardLinks,
    frame: PAPER,
    seed: 8,
    sliders: [SPEED],
    params: ({ seed, speed }) => ({ seed, cards: CARDS, speed }),
  }),
  appWipe: define({
    icon: AppWindow,
    Effect: AppWipe,
    frame: PAPER,
    sliders: [SPEED],
    params: ({ speed }) => ({ speed }),
  }),
  querySteps: define({
    icon: Database,
    Effect: QuerySteps,
    sliders: [SPEED],
    params: ({ speed }, { querySteps: { captions: { start, keep, add, group, sort, ...labels } } }) => ({
      ...QUESTION, steps: [start, keep, add, group, sort], rows: ANSWER, labels, speed,
    }),
  }),
  taskRouter: define({
    icon: Split,
    Effect: TaskRouter,
    sliders: [SPEED],
    params: ({ speed }) => ({ tasks: TASKS, targets: TARGETS, speed }),
  }),
  classDiagram: define({
    icon: Workflow,
    Effect: ClassDiagram,
    sliders: [SPEED],
    params: ({ speed }, { classDiagram: { captions: { title, detail } } }) => ({
      ...TYPES, notes: [title, detail] as const, speed,
    }),
  }),
  branchGraph: define({
    icon: GitBranch,
    Effect: BranchGraph,
    seed: 5,
    sliders: [SPEED],
    params: ({ seed, speed }) => ({ seed, commits: COMMITS, speed }),
  }),
  deployOrder: define({
    icon: ListChecks,
    Effect: DeployOrder,
    sliders: [SPEED],
    params: ({ speed }, { deployOrder: { captions } }) => ({ files: STEPS, labels: captions, speed }),
  }),
  terminalFarm: define({
    icon: SquareTerminal,
    Effect: TerminalFarm,
    seed: 5,
    sliders: [SPEED],
    params: ({ seed, speed }, { terminalFarm: { captions } }) => ({
      seed, lines: CODE, speed, states: [captions.write, captions.test, captions.done] as const,
    }),
  }),
  arcGauge: define({
    icon: Gauge,
    Effect: ArcGauge,
    seed: 5,
    sliders: [SPEED],
    params: ({ seed, speed }, { arcGauge: { captions: { label, rest } } }) => ({
      seed, speed, value: RUST_SHARE, label, sides: ['Rust', rest] as const, rows: LANGUAGES,
    }),
  }),
  robotParade: define({
    icon: Bot,
    Effect: RobotParade,
    seed: 5,
    sliders: [
      { key: 'robots', min: 1, max: 14, step: 1, initial: 10 },
      SPEED,
    ],
    params: ({ seed, robots, speed }) => ({ seed, lanes: TESTED, robots, speed }),
  }),
  sortingBowl: define({
    icon: Soup,
    Effect: SortingBowl,
    seed: 5,
    frame: PAPER,
    sliders: [{ key: 'keep', min: 1, max: 9, step: 1, initial: 5, rebuild: true }, SPEED],
    params: ({ seed, keep, speed }, { sortingBowl: { captions } }) => ({ seed, keep, speed, labels: captions }),
  }),
  cardFlight: define({
    icon: GalleryThumbnails,
    Effect: CardFlight,
    className: 'rounded-lg bg-sheet',
    seed: 9,
    sliders: [{ key: 'cards', min: 9, max: 30, step: 1, initial: 18, rebuild: true }, SPEED],
    params: ({ seed, cards, speed }) => ({ seed, cards, speed }),
  }),
} satisfies Displays
