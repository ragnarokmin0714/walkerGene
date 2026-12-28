'use client'

import { createEffect } from '../create-effect'
import type { WaterLineParams } from './types'

/** 水位線：累積的賺賠，水面上下兩種顏色 */
export const WaterLine = createEffect<WaterLineParams>(() => import('./engine'), 'water-line')
