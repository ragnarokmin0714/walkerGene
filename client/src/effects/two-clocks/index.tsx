'use client'

import { createEffect } from '../create-effect'
import type { TwoClocksParams } from './types'

/** 兩個時鐘：橫軸是什麼時候是真的，縱軸是什麼時候才知道；十字線指到哪裡，就查那時候的帳 */
export const TwoClocks = createEffect<TwoClocksParams>(() => import('./engine'), 'two-clocks')
