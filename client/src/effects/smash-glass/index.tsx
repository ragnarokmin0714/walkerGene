'use client'

import { createEffect } from '../create-effect'
import type { SmashGlassParams } from './types'

/** 照片是一片玻璃：點哪裡就從哪裡裂開，碎片掉光之後露出下一張 */
export const SmashGlass = createEffect<SmashGlassParams>(() => import('./engine'), 'smash-glass')
