'use client'

import { createEffect } from '../create-effect'
import type { HeatFieldParams } from './types'

/** 熱區：一格一格的方塊裡有幾團熱源在呼吸，一條線從中間穿過 */
export const HeatField = createEffect<HeatFieldParams>(() => import('./engine'), 'heat-field')
