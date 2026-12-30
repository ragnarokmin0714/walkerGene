'use client'

import { createEffect } from '../create-effect'
import type { BookHeatParams } from './types'

/** 掛單熱圖：還沒成交的單子在哪個價格排隊，排得多就亮，價格常常撞上去 */
export const BookHeat = createEffect<BookHeatParams>(() => import('./engine'), 'book-heat')
