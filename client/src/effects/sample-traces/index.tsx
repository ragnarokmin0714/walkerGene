'use client'

import { createEffect } from '../create-effect'
import type { SampleTracesParams } from './types'

/** 手繪波形：像用鋼筆畫在紙上的紀錄 */
export const SampleTraces = createEffect<SampleTracesParams>(() => import('./engine'), 'sample-traces')
