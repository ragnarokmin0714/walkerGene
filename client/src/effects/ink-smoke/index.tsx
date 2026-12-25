'use client'

import { createEffect } from '../create-effect'
import type { InkSmokeParams } from './types'

/** 水裡的墨煙：幾層薄紗沿著一條彎曲的路徑翻捲，摺起來的邊緣特別濃 */
export const InkSmoke = createEffect<InkSmokeParams>(() => import('./engine'), 'ink-smoke')
