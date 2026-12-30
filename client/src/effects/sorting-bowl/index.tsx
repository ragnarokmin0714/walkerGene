'use client'

import { createEffect } from '../create-effect'
import type { SortingBowlParams } from './types'

/** 分揀碗：紙條倒進碗裡，一張一張看過，不要的丟到下面 */
export const SortingBowl = createEffect<SortingBowlParams>(() => import('./engine'), 'sorting-bowl')
