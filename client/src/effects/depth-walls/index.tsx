'use client'

import { createEffect } from '../create-effect'
import type { DepthWallsParams } from './types'

/** 買賣牆：兩邊的數量往外疊高，遇到大單就立起一道牆 */
export const DepthWalls = createEffect<DepthWallsParams>(() => import('./engine'), 'depth-walls')
