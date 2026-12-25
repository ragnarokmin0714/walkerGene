'use client'

import { createEffect } from '../create-effect'
import type { TickDialParams } from './types'

/** 刻度盤：指針一格一格掃過每一組，刻度跟著伸長。畫的是深色的線，要放在淺色的底上 */
export const TickDial = createEffect<TickDialParams>(() => import('./engine'), 'tick-dial')
