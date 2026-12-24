'use client'

import { createEffect } from '../create-effect'
import type { PriceLadderParams } from './types'

/** 報價梯：市場價格停在中間，自己的估價在旁邊移動，兩者拉開時亮起來 */
export const PriceLadder = createEffect<PriceLadderParams>(() => import('./engine'), 'price-ladder')
