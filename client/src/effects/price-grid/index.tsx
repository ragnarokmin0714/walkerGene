'use client'

import { createEffect } from '../create-effect'
import type { PriceGridParams } from './types'

/** 報價格：股價每走一天，四十二張買權就重新算一次價錢 */
export const PriceGrid = createEffect<PriceGridParams>(() => import('./engine'), 'price-grid')
