'use client'

import { createEffect } from '../create-effect'
import type { LeadRingParams } from './types'

/** 誰先動：兩兩比對，找有沒有人總是早幾天動 */
export const LeadRing = createEffect<LeadRingParams>(() => import('./engine'), 'lead-ring')
