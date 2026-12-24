'use client'

import { createEffect } from '../create-effect'
import type { ChargeBarParams } from './types'

/** 充能條：會發光的長條，亮帶從左邊掃到目前的進度 */
export const ChargeBar = createEffect<ChargeBarParams>(() => import('./engine'), 'charge-bar')
