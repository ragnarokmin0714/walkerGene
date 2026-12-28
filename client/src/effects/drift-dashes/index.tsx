'use client'

import { createEffect } from '../create-effect'
import type { DriftDashesParams } from './types'

/** 漂流短線：推散、排整齊、回到原點 */
export const DriftDashes = createEffect<DriftDashesParams>(() => import('./engine'), 'drift-dashes')
