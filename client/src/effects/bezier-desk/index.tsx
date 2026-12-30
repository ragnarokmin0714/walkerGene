'use client'

import { createEffect } from '../create-effect'
import type { BezierDeskParams } from './types'

/** 曲線桌：拉動控制點，旁邊的 SVG 原始碼跟著改。可以用滑鼠或手指拉；畫的是深色的線，要放在淺色的底上 */
export const BezierDesk = createEffect<BezierDeskParams>(() => import('./engine'), 'bezier-desk')
