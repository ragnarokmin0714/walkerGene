'use client'

import { createEffect } from '../create-effect'
import type { PalmScanParams } from './types'

/** 掌紋掃描：逐列顯出紋路、鎖定五個指尖、連起特徵點，最後跳出警示牌 */
export const PalmScan = createEffect<PalmScanParams>(() => import('./engine'), 'palm-scan')
