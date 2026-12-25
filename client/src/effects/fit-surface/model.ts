import { factor, solveLower, solveUpper, square } from '../core/linear'
import { clamp } from '../core/math'
import { createTicker, warmUp } from '../core/ticker'
import { volatilitySurface, type Shape, type Surface } from './heston'
import type { Random } from '../core/random'

const STEP_SECONDS = 0.55
/** 貼合之後停幾秒，再換下一張曲面 */
const HOLD_SECONDS = 5
const WARM_UP = 6
const FIRST_GUESS: Shape = [0.05, 0.05, 0.6, -0.5]
const LOWEST: Shape = [0.004, 0.01, 0.1, -0.95]
const HIGHEST: Shape = [0.3, 0.3, 2, 0.2]
const PARTS = [0, 1, 2, 3] as const

const eachCell = (surface: Surface, visit: (value: number, row: number, column: number) => void) =>
  surface.forEach((row, i) => row.forEach((value, j) => visit(value, i, j)))

const drawShape = (random: Random): Shape => [
  random.range(0.16, 0.42) ** 2, random.range(0.2, 0.36) ** 2, random.range(0.45, 1.1), random.range(-0.86, -0.32),
]

/** 一張看不見的曲面，只給 63 個帶雜訊的點；每一步調整四個參數，讓曲面貼上去（Levenberg–Marquardt） */
export function createFit(random: Random, noise: number) {
  let damping = 0.01
  let error = 0
  let hold = 0
  const model = {
    truth: FIRST_GUESS,
    guess: FIRST_GUESS,
    points: [] as number[][],
    surface: [] as number[][],
    /** 平均差幾個百分點 */
    miss: 0,
  }

  const missOf = (surface: Surface): number => {
    let sum = 0

    eachCell(surface, (value, i, j) => {
      sum += (value - model.points[i][j]) ** 2
    })

    return sum
  }

  const accept = (guess: Shape, surface: number[][], next: number) => {
    model.guess = guess
    model.surface = surface
    error = next
    model.miss = Math.sqrt(next / (surface.length * surface[0].length)) * 100
  }

  const start = () => {
    model.truth = drawShape(random)
    model.points = volatilitySurface(model.truth).map((row) => row.map((value) => value + noise * random.gauss()))
    damping = 0.01
    hold = 0

    const surface = volatilitySurface(model.guess)

    accept(model.guess, surface, missOf(surface))
  }

  /** 每個參數動一點點，曲面各處會改變多少 */
  const slopes = (): Surface[] => PARTS.map((part) => {
    const nudge = Math.max(1e-5, Math.abs(model.guess[part]) * 1e-3)
    const moved = model.guess.map((value, i) => i === part ? value + nudge : value) as unknown as Shape

    return volatilitySurface(moved).map((row, i) => row.map((value, j) => (value - model.surface[i][j]) / nudge))
  })

  /** 照著坡度往下走一步；走過頭就縮小步伐再試 */
  const improve = () => {
    const slope = slopes()
    const product = (a: Surface, other: (i: number, j: number) => number) => {
      let sum = 0

      eachCell(a, (value, i, j) => {
        sum += value * other(i, j)
      })

      return sum
    }
    const curve = square(PARTS.length, (a, b) => product(slope[a], (i, j) => slope[b][i][j]))
    const pull = slope.map((part) => product(part, (i, j) => model.points[i][j] - model.surface[i][j]))

    for (let tries = 0; tries < 5; tries++) {
      const lower = factor(curve.map((row, i) => row.map((value, j) => i === j ? value * (1 + damping) : value)))
      const move = solveUpper(lower, solveLower(lower, pull))
      const guess = model.guess.map((value, i) => clamp(value + move[i], LOWEST[i], HIGHEST[i])) as unknown as Shape
      const surface = volatilitySurface(guess)
      const next = missOf(surface)

      if (next < error) {
        if (error - next < error * 0.004) hold = HOLD_SECONDS
        damping = Math.max(1e-6, damping / 8)
        accept(guess, surface, next)

        return
      }

      damping *= 6
    }

    hold = HOLD_SECONDS
  }

  const step = () => {
    if (hold <= 0) {
      improve()

      return
    }

    hold -= STEP_SECONDS
    if (hold <= 0) start()
  }

  start()
  warmUp(WARM_UP, step)

  return { model, advance: createTicker(STEP_SECONDS, step) }
}

export type FitModel = ReturnType<typeof createFit>['model']
