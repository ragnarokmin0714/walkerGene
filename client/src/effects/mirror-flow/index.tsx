'use client'

import { createEffect } from '../create-effect'
import type { MirrorFlowParams } from './types'

/** 對鏡長條：兩邊的量以中線為鏡子往上下長，底下是兩邊各占幾成 */
export const MirrorFlow = createEffect<MirrorFlowParams>(() => import('./engine'), 'mirror-flow')
