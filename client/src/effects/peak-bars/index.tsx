'use client'

import { createEffect } from '../create-effect'
import type { PeakBarsParams } from './types'

/** 頻譜柱：一格一格的音量燈，頂端的蓋子慢慢掉下來 */
export const PeakBars = createEffect<PeakBarsParams>(() => import('./engine'), 'peak-bars')
