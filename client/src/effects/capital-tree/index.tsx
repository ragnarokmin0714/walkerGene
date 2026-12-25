'use client'

import { createEffect } from '../create-effect'
import type { CapitalTreeParams } from './types'

/** 分錢樹：把常常一起漲跌的併在同一枝，再從樹根把總額分下去 */
export const CapitalTree = createEffect<CapitalTreeParams>(() => import('./engine'), 'capital-tree')
