'use client'

import { createEffect } from '../create-effect'
import type { LiveTilesParams } from './types'

/** 活圖示磚：六塊小磚各自演一小段，不必點開就知道裡面在做什麼。畫的是深色的線，要放在淺色的底上 */
export const LiveTiles = createEffect<LiveTilesParams>(() => import('./engine'), 'live-tiles')
