'use client'

import { createEffect } from '../create-effect'
import type { StrikePathsParams } from './types'

/** 收在線上：兩百多條可能的路，收盤時有幾條在線的上面 */
export const StrikePaths = createEffect<StrikePathsParams>(() => import('./engine'), 'strike-paths')
