'use client'

import { createEffect } from '../create-effect'
import type { JumpFinderParams } from './types'

/** 抓跳動：在平常的晃動裡，找出突然跳一下的那幾步 */
export const JumpFinder = createEffect<JumpFinderParams>(() => import('./engine'), 'jump-finder')
