'use client'

import { createEffect } from '../create-effect'
import type { YieldCurveParams } from './types'

/** 利率曲線：一步一步往前走，走過的樣子留在後面慢慢變淡；短的比長的高時整條變紅 */
export const YieldCurve = createEffect<YieldCurveParams>(() => import('./engine'), 'yield-curve')
