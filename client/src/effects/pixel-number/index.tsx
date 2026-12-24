'use client'

import { createEffect } from '../create-effect'
import type { PixelNumberParams } from './types'

/** 點陣數字：一路跳到目標值的大數字 */
export const PixelNumber = createEffect<PixelNumberParams>(() => import('./engine'), 'pixel-number')
