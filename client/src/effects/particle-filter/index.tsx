'use client'

import { createEffect } from '../create-effect'
import type { ParticleFilterParams } from './types'

/** 粒子濾波：幾百顆粒子一起猜一條看不見的線，猜得準的留下來 */
export const ParticleFilter = createEffect<ParticleFilterParams>(() => import('./engine'), 'particle-filter')
