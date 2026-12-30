'use client'

import { createEffect } from '../create-effect'
import type { NewsBendParams } from './types'

/** 消息轉彎：一句話進來，整把預測扇跟著轉彎 */
export const NewsBend = createEffect<NewsBendParams>(() => import('./engine'), 'news-bend')
