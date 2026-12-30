'use client'

import { createEffect } from '../create-effect'
import type { MinuteWallParams } from './types'

/** 分鐘牆：一欄一天、一列半小時，越亮的格子那半小時起伏越大 */
export const MinuteWall = createEffect<MinuteWallParams>(() => import('./engine'), 'minute-wall')
