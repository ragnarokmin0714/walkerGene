'use client'

import { createEffect } from '../create-effect'
import type { RainBenchParams } from './types'

/** 雨裡的長椅：雨打在傘上會濺開，風跟著滑鼠，樹會搖，樹上的鳥會飛走 */
export const RainBench = createEffect<RainBenchParams>(() => import('./engine'), 'rain-bench')
