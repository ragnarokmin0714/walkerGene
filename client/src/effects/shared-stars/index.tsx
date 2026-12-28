'use client'

import { createEffect } from '../create-effect'
import type { SharedStarsParams } from './types'

/** 共用星圖：一顆星帶著幾顆小點，兩顆星有一樣的小點就牽一條紅線 */
export const SharedStars = createEffect<SharedStarsParams>(() => import('./engine'), 'shared-stars')
