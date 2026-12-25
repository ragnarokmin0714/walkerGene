'use client'

import { createEffect } from '../create-effect'
import type { AlertStackParams } from './types'

/** 通知堆：新的從上面滑進來，把舊的往下擠，越舊越淡 */
export const AlertStack = createEffect<AlertStackParams>(() => import('./engine'), 'alert-stack')
