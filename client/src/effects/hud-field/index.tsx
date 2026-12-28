'use client'

import { createEffect } from '../create-effect'
import type { HudFieldParams } from './types'

/** 散在整頁背景上的白色儀器：捲得越快轉得越快，上面的數字都是真的 */
export const HudField = createEffect<HudFieldParams>(() => import('./engine'), 'hud-field')
