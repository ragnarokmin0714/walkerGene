'use client'

import { createEffect } from '../create-effect'
import type { MemoryScanParams } from './types'

/** 記憶體掃描：一格一格的位元組，血量每變一次就再篩一次，最後只剩一個位址，然後鎖住。畫的是深色的線，要放在淺色的底上 */
export const MemoryScan = createEffect<MemoryScanParams>(() => import('./engine'), 'memory-scan')
