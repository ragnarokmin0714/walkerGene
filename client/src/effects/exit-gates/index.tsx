'use client'

import { createEffect } from '../create-effect'
import type { ExitGatesParams } from './types'

/** 三道出口：從同一點放出幾百條隨機的路，數一數各從哪一道門出去 */
export const ExitGates = createEffect<ExitGatesParams>(() => import('./engine'), 'exit-gates')
