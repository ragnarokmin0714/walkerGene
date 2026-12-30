'use client'

import { createEffect } from '../create-effect'
import type { FootPrintsParams, LightRoadParams } from './types'

/** 一排腳印跟著捲動往下走，碰到文字就跳過去；滑鼠走到哪裡，還有另外一個人跟到哪裡 */
export const FootPrints = createEffect<FootPrintsParams>(() => import('./engine'), 'foot-prints')

/** 關燈之後，從籤頁射出來的一道光：碰到頁邊就折返，照出一路的腳印，光走到哪裡天就亮到哪裡 */
export const LightRoad = createEffect<LightRoadParams>(() => import('./light'), 'light-road')
