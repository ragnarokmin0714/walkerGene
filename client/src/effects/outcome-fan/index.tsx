'use client'

import { createEffect } from '../create-effect'
import type { OutcomeFanParams } from './types'

/** 關係扇：幾種可能的結果，各自牽著一大把線索 */
export const OutcomeFan = createEffect<OutcomeFanParams>(() => import('./engine'), 'outcome-fan')
