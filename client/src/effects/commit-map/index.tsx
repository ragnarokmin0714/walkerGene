'use client'

import { createEffect } from '../create-effect'
import type { CommitMapParams } from './types'

/** 提交星圖：一次提交一點，照著日期一點一點長出來；下面的時間軸可以抓著往回拉。畫的是深色的線，要放在淺色的底上 */
export const CommitMap = createEffect<CommitMapParams>(() => import('./engine'), 'commit-map')
