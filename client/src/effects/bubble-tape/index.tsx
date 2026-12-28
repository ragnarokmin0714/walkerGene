'use client'

import { createEffect } from '../create-effect'
import type { BubbleTapeParams } from './types'

/** 成交泡泡：一筆成交一顆泡泡，越大筆越大顆 */
export const BubbleTape = createEffect<BubbleTapeParams>(() => import('./engine'), 'bubble-tape')
