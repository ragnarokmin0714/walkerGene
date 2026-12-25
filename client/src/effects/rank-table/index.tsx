'use client'

import { createEffect } from '../create-effect'
import type { RankTableParams } from './types'

/** 即時排行：數字一直在跳，漲得多的往上爬，跌得多的往下掉 */
export const RankTable = createEffect<RankTableParams>(() => import('./engine'), 'rank-table')
