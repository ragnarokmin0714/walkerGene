'use client'

import { createEffect } from '../create-effect'
import type { ScoreLadderParams } from './types'

/** 評分梯：提案一個一個飛進來，打完分數才決定收不收 */
export const ScoreLadder = createEffect<ScoreLadderParams>(() => import('./engine'), 'score-ladder')
