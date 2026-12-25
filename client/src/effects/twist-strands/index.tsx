'use client'

import { createEffect } from '../create-effect'
import type { TwistStrandsParams } from './types'

/** 絞線：一束細線一邊往前走一邊擰，交叉的地方收成一點 */
export const TwistStrands = createEffect<TwistStrandsParams>(() => import('./engine'), 'twist-strands')
