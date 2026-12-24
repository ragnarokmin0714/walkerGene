'use client'

import { createEffect } from '../create-effect'
import type { LagBarsParams } from './types'

/** 對位長條：把兩條線前後錯開來比，最像的那一格標成黃色 */
export const LagBars = createEffect<LagBarsParams>(() => import('./engine'), 'lag-bars')
