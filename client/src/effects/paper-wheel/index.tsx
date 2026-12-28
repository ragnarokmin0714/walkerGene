'use client'

import { createEffect } from '../create-effect'
import type { PaperWheelParams } from './types'

/** 紙輪：印滿字的大輪子，行者沿著路往外走 */
export const PaperWheel = createEffect<PaperWheelParams>(() => import('./engine'), 'paper-wheel')
