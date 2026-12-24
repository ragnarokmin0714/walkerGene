'use client'

import { createEffect } from '../create-effect'
import type { RollingNumberParams } from './types'

/** 滾輪數字：有變的那幾位往上滾，沒變的不動 */
export const RollingNumber = createEffect<RollingNumberParams>(() => import('./engine'), 'rolling-number')
