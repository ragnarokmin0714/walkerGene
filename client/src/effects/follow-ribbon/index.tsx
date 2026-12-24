'use client'

import { createEffect } from '../create-effect'
import type { FollowRibbonParams } from './types'

/** 追隨線：一條線晚幾步跟著另一條，中間的空隙依誰在上面換色 */
export const FollowRibbon = createEffect<FollowRibbonParams>(() => import('./engine'), 'follow-ribbon')
