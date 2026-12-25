'use client'

import { createEffect } from '../create-effect'
import type { TailCloudParams } from './types'

/** 尾巴雲：平常看不太出關聯的兩邊，壞事卻常常一起來 */
export const TailCloud = createEffect<TailCloudParams>(() => import('./engine'), 'tail-cloud')
