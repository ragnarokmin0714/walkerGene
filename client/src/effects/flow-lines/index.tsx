'use client'

import { createEffect } from '../create-effect'
import type { FlowLinesParams } from './types'

/** 匯流線：一束線從左邊鼓起、收進右邊，光點沿線移動 */
export const FlowLines = createEffect<FlowLinesParams>(() => import('./engine'), 'flow-lines')
