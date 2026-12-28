'use client'

import { createEffect } from '../create-effect'
import type { HonestBandParams } from './types'

/** 誠實的範圍：說好九成落在裡面，就真的有九成 */
export const HonestBand = createEffect<HonestBandParams>(() => import('./engine'), 'honest-band')
