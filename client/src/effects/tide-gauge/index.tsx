'use client'

import { createEffect } from '../create-effect'
import type { TideGaugeParams } from './types'

/** 潮差：上面是走勢與它的平均，下面的潮水是兩者的差 */
export const TideGauge = createEffect<TideGaugeParams>(() => import('./engine'), 'tide-gauge')
