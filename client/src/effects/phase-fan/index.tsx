'use client'

import { createEffect } from '../create-effect'
import type { PhaseFanParams } from './types'

/** 相位扇：由左邊一點張開的扇形，中間的亮帶來回移動 */
export const PhaseFan = createEffect<PhaseFanParams>(() => import('./engine'), 'phase-fan')
