'use client'

import { createEffect } from '../create-effect'
import type { ChalkBoardParams } from './types'

/** 可以拿粉筆畫、拿板擦擦的黑板；粉筆灰會往下掉，擦過的地方留著淡淡的痕跡 */
export const ChalkBoard = createEffect<ChalkBoardParams>(() => import('./engine'), 'chalk-board')
