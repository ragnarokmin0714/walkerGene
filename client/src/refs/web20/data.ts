import type { FiberGroup } from '@/effects/fiber-torus/types'
import type { Star } from '@/effects/shared-stars/types'

/** 全部是編的名字與數字 */

export const COLORS = ['#3d5a9c', '#ffd54a', '#5fe8a0', '#ff5470', '#c4a6f5'] as const
export const KINDS = ['Quotes', 'Takes', 'Fills', 'Cancels', 'Late'] as const

export const STARS: readonly Star[] = [
  { name: 'ALPHA', parts: ['north', 'river', 'stone', 'cloud', 'ember'] },
  { name: 'BRAVO', parts: ['north', 'river', 'maple', 'frost'] },
  { name: 'CEDAR', parts: ['stone', 'cloud', 'maple', 'tide', 'spark'] },
  { name: 'DELTA', parts: ['ember', 'frost', 'tide'] },
  { name: 'ECHO', parts: ['north', 'spark', 'cloud', 'dune'] },
  { name: 'FLINT', parts: ['river', 'dune', 'stone'] },
]

export const FIBERS: readonly FiberGroup[] = [
  ['tape', 420, 38, '62 score'], ['flow', 380, 44, '77 score'], ['oracle', 260, 20, '40 score'], ['volume', 340, 31, '57 score'],
  ['cross', 300, 26, '71 score'], ['close', 240, 18, '26 score'], ['spread', 280, 24, '48 score'],
].map(([name, fibers, pins, result], i) => ({
  name: String(name), fibers: Number(fibers), pins: Number(pins), result: String(result),
  color: ['#ffd54a', '#5fe8a0', '#ff5470', '#8fd0ea', '#c4a6f5', '#ff8a3d', '#a9d8f5'][i],
}))

export const RULES = [
  'Entry: fair above ask by 2.5¢', 'At most 2% of the wallet', 'Skip when the spread is over 3¢', 'Take when the book catches up',
  'Stop when the model flips', 'Cool down after a loss', 'Every number here is made up',
] as const
