'use client'

import { createEffect } from '../create-effect'
import type { FiberBloomParams } from './types'

/** 纖維花：幾千根發光的纖維圍成一朵花，打開又縮起來 */
export const FiberBloom = createEffect<FiberBloomParams>(() => import('./engine'), 'fiber-bloom')
