'use client'

import { createEffect } from '../create-effect'
import type { BeliefFieldParams } from './types'

/** 信念場：一群人互相說服，差太多的話就聽不進去 */
export const BeliefField = createEffect<BeliefFieldParams>(() => import('./engine'), 'belief-field')
