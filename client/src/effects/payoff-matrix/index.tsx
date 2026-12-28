'use client'

import { createEffect } from '../create-effect'
import type { PayoffMatrixParams } from './types'

/** 盈虧矩陣：每一種結局各會賺或賠多少，先全部算出來 */
export const PayoffMatrix = createEffect<PayoffMatrixParams>(() => import('./engine'), 'payoff-matrix')
