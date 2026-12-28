import type { Random } from '../core/random'

/** 一條路最多走幾步；走完還沒碰到上下兩道門，就從時間那道門出去 */
export const STEPS = 120
/** 碰到上下兩道門的時間分成幾格、時間那道門的位置分成幾格來數 */
export const BINS = 40
export const SLOTS = 16
/** 左邊那段已經走過的路有幾步 */
export const HISTORY = 70

/** 下面那道門離起點多遠 */
const FLOOR = 14
/** 一步大約走多遠 */
const STRIDE = 1.5
/** 完全一面倒時，每一步多偏多少 */
const DRIFT = 0.16
/** 每秒放出幾條、每秒走幾步 */
const LAUNCH = 90
const PACE = 46
/** 一輪幾秒，最後幾秒不再放新的 */
const ROUND = 15
const LAST_CALL = 4

export type Gate = 'top' | 'bottom' | 'time'

export interface Gates {
  top: number
  bottom: number
}

export interface Walk {
  /** 每一步的位置；最後一個就在門上 */
  values: number[]
  gate: Gate
}

/** 從 start 出發走一條隨機的路，碰到哪一道門就停 */
export function walkOut(random: Random, start: number, { top, bottom }: Gates, lean: number): Walk {
  const values = [start]

  for (let step = 1; step <= STEPS; step++) {
    const value = values[step - 1] + random.gauss() * STRIDE + lean * DRIFT

    if (value >= top) return { values: [...values, top], gate: 'top' }
    if (value <= bottom) return { values: [...values, bottom], gate: 'bottom' }
    values.push(value)
  }

  return { values, gate: 'time' }
}

interface Tally {
  /** 三道門各出去幾條 */
  exits: Record<Gate, number>
  top: number[]
  bottom: number[]
  time: number[]
  /** 出去的路總共走了幾步 */
  steps: number
  /** 每一步所有路的總和；出去之後就停在門上 */
  sums: Float64Array
}

const emptyTally = (): Tally => ({
  exits: { top: 0, bottom: 0, time: 0 },
  top: Array<number>(BINS).fill(0),
  bottom: Array<number>(BINS).fill(0),
  time: Array<number>(SLOTS).fill(0),
  steps: 0,
  sums: new Float64Array(STEPS + 1),
})

/** 出去的路記到門上 */
export function record(tally: Tally, { values, gate }: Walk, { top, bottom }: Gates) {
  const taken = values.length - 1
  const end = values[taken]

  tally.exits[gate]++
  tally.steps += taken
  for (let step = 0; step <= STEPS; step++) tally.sums[step] += values[Math.min(step, taken)]
  if (gate === 'time') tally.time[Math.min(SLOTS - 1, Math.floor((end - bottom) / (top - bottom) * SLOTS))]++
  else tally[gate][Math.min(BINS - 1, Math.floor(taken / STEPS * BINS))]++
}

/** 還在路上的一條，走到第幾步 */
export interface Flight extends Walk {
  age: number
}

/** 一輪一輪放出幾百條路；換一輪就從新的地方出發 */
export function createRuns(random: Random, reach: number, lean: number) {
  const state = {
    history: [] as number[],
    gates: { top: 0, bottom: 0 },
    flights: [] as Flight[],
    tally: emptyTally(),
    /** 這一輪過了幾秒 */
    age: 0,
  }

  const restart = () => {
    const history = [random.range(38, 62)]

    for (let i = 1; i < HISTORY; i++) history.push(history[i - 1] + random.gauss() * STRIDE * 0.8 + (50 - history[i - 1]) * 0.02)

    const start = history[HISTORY - 1]

    Object.assign(state, {
      history, gates: { top: start + reach, bottom: start - FLOOR }, flights: [], tally: emptyTally(), age: 0,
    })
  }

  const advance = (dt: number) => {
    const { flights, tally, gates, history } = state
    const due = Math.floor(Math.min(state.age + dt, ROUND - LAST_CALL) * LAUNCH) - Math.floor(Math.min(state.age, ROUND - LAST_CALL) * LAUNCH)

    state.age += dt
    for (const flight of flights) flight.age += dt * PACE
    for (const flight of flights) if (flight.age >= flight.values.length - 1) record(tally, flight, gates)
    state.flights = flights.filter(({ age, values }) => age < values.length - 1)

    for (let i = 0; i < due; i++) {
      state.flights.push({ ...walkOut(random, history[HISTORY - 1], gates, lean), age: random.next() * dt * PACE })
    }

    if (state.age > ROUND) restart()
  }

  restart()

  return { state, advance }
}
