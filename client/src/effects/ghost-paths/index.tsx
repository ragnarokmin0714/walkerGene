'use client'

import { createEffect } from '../create-effect'
import type { GhostPathsParams } from './types'

/** 平行路線：背景是其他可能的走法，幾條亮線是正在走的這一次 */
export const GhostPaths = createEffect<GhostPathsParams>(() => import('./engine'), 'ghost-paths')
