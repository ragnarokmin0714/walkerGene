'use client'

import { createEffect } from '../create-effect'
import type { GlowAreaParams } from './types'

/** 發光走勢：面積圖與一條比率線，線頭一明一暗 */
export const GlowArea = createEffect<GlowAreaParams>(() => import('./engine'), 'glow-area')
