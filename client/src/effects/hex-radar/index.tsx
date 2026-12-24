'use client'

import { createEffect } from '../create-effect'
import type { HexRadarParams } from './types'

/** 六角雷達：六個角各自起伏，一根指針繞著中心轉 */
export const HexRadar = createEffect<HexRadarParams>(() => import('./engine'), 'hex-radar')
