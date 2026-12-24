'use client'

import { createEffect } from '../create-effect'
import type { WireRingParams } from './types'

/** 接線盤：四周的插座用曲線接到中央的刻度環，光點沿線流過 */
export const WireRing = createEffect<WireRingParams>(() => import('./engine'), 'wire-ring')
