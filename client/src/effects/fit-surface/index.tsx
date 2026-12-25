'use client'

import { createEffect } from '../create-effect'
import type { FitSurfaceParams } from './types'

/** 擬合曲面：只看得到 63 個點，一步一步調整四個參數，讓曲面貼上去 */
export const FitSurface = createEffect<FitSurfaceParams>(() => import('./engine'), 'fit-surface')
