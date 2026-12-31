'use client'

import { createEffect } from '../create-effect'
import type { CardFlightParams } from './types'

/** 卡片飛行：一格一格的清單散開，飛成繞著講堂轉的兩圈 */
export const CardFlight = createEffect<CardFlightParams>(() => import('./engine'), 'card-flight')
