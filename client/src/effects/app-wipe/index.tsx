'use client'

import { createEffect } from '../create-effect'
import type { AppWipeParams } from './types'

/** 介面掃換：五個小程式輪流上場，由一條滑桿從左邊掃過去換。畫的是深色的線，要放在淺色的底上 */
export const AppWipe = createEffect<AppWipeParams>(() => import('./engine'), 'app-wipe')
