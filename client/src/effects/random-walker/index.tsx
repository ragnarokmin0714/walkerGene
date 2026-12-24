'use client'

import { createEffect } from '../create-effect'
import type { RandomWalkerParams } from './types'

/** 隨機漫步者：左邊是走過的路與可能到達的範圍，右邊是停在線上方的機率 */
export const RandomWalker = createEffect<RandomWalkerParams>(() => import('./engine'), 'random-walker')
