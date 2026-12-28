'use client'

import { createEffect } from '../create-effect'
import type { EdgeChainsParams } from './types'

/** 四條鏈：從不同的地方出發，猜優勢是真的還是運氣 */
export const EdgeChains = createEffect<EdgeChainsParams>(() => import('./engine'), 'edge-chains')
