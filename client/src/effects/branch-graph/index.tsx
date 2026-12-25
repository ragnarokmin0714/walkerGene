'use client'

import { createEffect } from '../create-effect'
import type { BranchGraphParams } from './types'

/** 分支圖：每條分支從同一筆提交分出去，做完再併回主線 */
export const BranchGraph = createEffect<BranchGraphParams>(() => import('./engine'), 'branch-graph')
