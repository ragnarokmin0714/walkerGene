'use client'

import { createEffect } from '../create-effect'
import type { PairSweepParams } from './types'

/** 參數全掃：快線和慢線的每一種搭配都試一次，再看冠軍後來的成績 */
export const PairSweep = createEffect<PairSweepParams>(() => import('./engine'), 'pair-sweep')
