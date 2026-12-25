'use client'

import { createEffect } from '../create-effect'
import type { AerialScanParams } from './types'

/** 夜視空拍：即時算出來的運河城市，鏡頭慢慢移動，方框鎖住水面上的船 */
export const AerialScan = createEffect<AerialScanParams>(() => import('./engine'), 'aerial-scan')
