'use client'

import { createEffect } from '../create-effect'
import type { NeuralSphereParams } from './types'

/** 神經球：上千個節點鋪成的球，脈衝在節點之間傳遞 */
export const NeuralSphere = createEffect<NeuralSphereParams>(() => import('./engine'), 'neural-sphere')
