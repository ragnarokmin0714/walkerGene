'use client'

import { createEffect } from '../create-effect'
import type { ShareBarsParams } from './types'

/** 占比長條：每一根亮的那一段是其中一部分，光從底下往上掃 */
export const ShareBars = createEffect<ShareBarsParams>(() => import('./engine'), 'share-bars')
