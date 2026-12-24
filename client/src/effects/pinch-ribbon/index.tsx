'use client'

import { createEffect } from '../create-effect'
import type { PinchRibbonParams } from './types'

/** 束口帶：一條起伏的帶子，束緊的地方慢慢往左移 */
export const PinchRibbon = createEffect<PinchRibbonParams>(() => import('./engine'), 'pinch-ribbon')
