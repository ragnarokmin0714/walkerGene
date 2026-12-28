'use client'

import { createEffect } from '../create-effect'
import type { WaveletMapParams } from './types'

/** 小波圖：把價格拆成快慢不同的起伏，丟掉只是雜訊的那些 */
export const WaveletMap = createEffect<WaveletMapParams>(() => import('./engine'), 'wavelet-map')
