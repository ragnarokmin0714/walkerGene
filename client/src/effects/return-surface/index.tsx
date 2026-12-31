'use client'

import { createEffect } from '../create-effect'
import type { ReturnSurfaceParams } from './types'

/** 報酬地形：一千多種參數的成績排成一座山，日子往後移，山頂就換地方 */
export const ReturnSurface = createEffect<ReturnSurfaceParams>(() => import('./engine'), 'return-surface')
