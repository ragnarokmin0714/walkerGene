'use client'

import { createEffect } from '../create-effect'
import type { LongShortParams } from './types'

/** 多空河：八項東西各押多少，看漲的疊在零的上面，看跌的疊在下面 */
export const LongShort = createEffect<LongShortParams>(() => import('./engine'), 'long-short')
