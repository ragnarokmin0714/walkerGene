'use client'

import { createEffect } from '../create-effect'
import type { GoldWebParams } from './types'

/** 金色的點四處飄，靠近就連起來；指到哪裡就連到哪裡，點一下多四個 */
export const GoldWeb = createEffect<GoldWebParams>(() => import('./engine'), 'gold-web')
