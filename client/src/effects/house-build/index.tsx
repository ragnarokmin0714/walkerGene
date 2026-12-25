'use client'

import { createEffect } from '../create-effect'
import type { HouseBuildParams } from './types'

/** 蓋房子：平面圖與立面自己畫出來，再照著圖紙把房子一層一層蓋起來 */
export const HouseBuild = createEffect<HouseBuildParams>(() => import('./engine'), 'house-build')
