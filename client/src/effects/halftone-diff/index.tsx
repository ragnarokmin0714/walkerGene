'use client'

import { createEffect } from '../create-effect'
import type { HalftoneDiffParams } from './types'

/** 網點對照：兩張印出來的圖差在哪裡 */
export const HalftoneDiff = createEffect<HalftoneDiffParams>(() => import('./engine'), 'halftone-diff')
