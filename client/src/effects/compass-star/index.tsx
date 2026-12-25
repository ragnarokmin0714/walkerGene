'use client'

import { createEffect } from '../create-effect'
import type { CompassStarParams } from './types'

/** 羅盤星：一片一片的面拼成立體的星形，光繞著它轉 */
export const CompassStar = createEffect<CompassStarParams>(() => import('./engine'), 'compass-star')
