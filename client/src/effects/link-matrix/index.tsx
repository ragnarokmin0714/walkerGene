'use client'

import { createEffect } from '../create-effect'
import type { LinkMatrixParams } from './types'

/** 相關矩陣：每兩項有多像，亮框輪流停在每一對上 */
export const LinkMatrix = createEffect<LinkMatrixParams>(() => import('./engine'), 'link-matrix')
