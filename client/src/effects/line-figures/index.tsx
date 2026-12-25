'use client'

import { createEffect } from '../create-effect'
import type { LineFiguresParams } from './types'

/** 線描十圖：十個只用線和點畫成的小圖，輪流亮起來 */
export const LineFigures = createEffect<LineFiguresParams>(() => import('./engine'), 'line-figures')
