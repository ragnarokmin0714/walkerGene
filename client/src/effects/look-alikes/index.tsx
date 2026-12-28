'use client'

import { createEffect } from '../create-effect'
import type { LookAlikesParams } from './types'

/** 找相似：拿最近一段走勢和過去每一段比，看像的那幾段後來怎麼了 */
export const LookAlikes = createEffect<LookAlikesParams>(() => import('./engine'), 'look-alikes')
