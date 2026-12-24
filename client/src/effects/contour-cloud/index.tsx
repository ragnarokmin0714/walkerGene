'use client'

import { createEffect } from '../create-effect'
import type { ContourCloudParams } from './types'

/** 等高線雲：沿對角線聚集的點，外圈的等高線緩慢起伏 */
export const ContourCloud = createEffect<ContourCloudParams>(() => import('./engine'), 'contour-cloud')
