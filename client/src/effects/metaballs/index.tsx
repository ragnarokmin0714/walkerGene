'use client'

import { createEffect } from '../create-effect'
import type { MetaballsParams } from './types'

/** 融球：互相吸附的顆粒球，需要 WebGL */
export const Metaballs = createEffect<MetaballsParams>(() => import('./engine'), 'metaballs')
