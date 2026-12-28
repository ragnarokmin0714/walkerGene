'use client'

import { createEffect } from '../create-effect'
import type { OrbitNebulaParams } from './types'

/** 軌道星雲：三層塵埃與繞著它飛的白色軌道 */
export const OrbitNebula = createEffect<OrbitNebulaParams>(() => import('./engine'), 'orbit-nebula')
