'use client'

import { createEffect } from '../create-effect'
import type { AdVeilParams } from './types'

/** 廣告收起來：一頁網頁由上往下掃過去，廣告先結成一塊玻璃再縮掉，下面的文章往上補。畫的是深色的線，要放在淺色的底上 */
export const AdVeil = createEffect<AdVeilParams>(() => import('./engine'), 'ad-veil')
