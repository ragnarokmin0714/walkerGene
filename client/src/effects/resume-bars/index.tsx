'use client'

import { createEffect } from '../create-effect'
import type { ResumeBarsParams } from './types'

/** 斷點續傳：影片切成一段一段下載，斷線就停在那裡，接回來從同一段繼續。畫的是深色的線，要放在淺色的底上 */
export const ResumeBars = createEffect<ResumeBarsParams>(() => import('./engine'), 'resume-bars')
