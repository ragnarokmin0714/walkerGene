'use client'

import { createEffect } from '../create-effect'
import type { TrustCurveParams } from './types'

/** 校準曲線：說七成會發生的事，是不是真的發生了七成 */
export const TrustCurve = createEffect<TrustCurveParams>(() => import('./engine'), 'trust-curve')
