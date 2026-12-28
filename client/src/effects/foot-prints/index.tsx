'use client'

import { createEffect } from '../create-effect'
import type { FootPrintsParams } from './types'

/** 沿著一條路往下走的墨水腳印，捲到哪裡走到哪裡；另外一個人會跟著滑鼠走 */
export const FootPrints = createEffect<FootPrintsParams>(() => import('./engine'), 'foot-prints')
