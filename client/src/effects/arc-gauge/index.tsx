'use client'

import { createEffect } from '../create-effect'
import type { ArcGaugeParams } from './types'

/** 半圓錶：兩種顏色的刻度，中間寫占多少 */
export const ArcGauge = createEffect<ArcGaugeParams>(() => import('./engine'), 'arc-gauge')
