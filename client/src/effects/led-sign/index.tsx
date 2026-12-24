'use client'

import { createEffect } from '../create-effect'
import type { LedSignParams } from './types'

/** 跑馬燈：文字先變成點陣，再一顆燈一顆燈往左走 */
export const LedSign = createEffect<LedSignParams>(() => import('./engine'), 'led-sign')
