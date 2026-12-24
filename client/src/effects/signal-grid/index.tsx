'use client'

import { createEffect } from '../create-effect'
import type { SignalGridParams } from './types'

/** 訊號牆：新的格子從右邊進來，一格一格往左推 */
export const SignalGrid = createEffect<SignalGridParams>(() => import('./engine'), 'signal-grid')
