'use client'

import { createEffect } from '../create-effect'
import type { SatelliteShellParams } from './types'

/** 衛星殼層：兩千多顆衛星依真實的軌道高度與傾角繞著地球 */
export const SatelliteShell = createEffect<SatelliteShellParams>(() => import('./engine'), 'satellite-shell')
