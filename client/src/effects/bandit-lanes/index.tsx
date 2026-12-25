'use client'

import { createEffect } from '../create-effect'
import type { BanditLanesParams } from './types'

/** 邊試邊學：不知道哪條路最好，一邊試一邊把次數分給比較有希望的 */
export const BanditLanes = createEffect<BanditLanesParams>(() => import('./engine'), 'bandit-lanes')
