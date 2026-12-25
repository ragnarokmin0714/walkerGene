'use client'

import { createEffect } from '../create-effect'
import type { CrowdLatticeParams } from './types'

/** 人群磁鐵：每個人只看四個鄰居，整群人卻會自己倒向同一邊 */
export const CrowdLattice = createEffect<CrowdLatticeParams>(() => import('./engine'), 'crowd-lattice')
