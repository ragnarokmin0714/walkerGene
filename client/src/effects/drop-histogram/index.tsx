'use client'

import { createEffect } from '../create-effect'
import type { DropHistogramParams } from './types'

/** 落點分布：光點掉進各自的格子，撞到時閃一下 */
export const DropHistogram = createEffect<DropHistogramParams>(() => import('./engine'), 'drop-histogram')
