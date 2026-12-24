'use client'

import { createEffect } from '../create-effect'
import type { OrbitGlobeParams } from './types'

/** 軌道球：可以拖曳轉動、點選節點 */
export const OrbitGlobe = createEffect<OrbitGlobeParams>(() => import('./engine'), 'orbit-globe')
