'use client'

import { createEffect } from '../create-effect'
import type { OrbitTrackParams } from './types'

/** 軌道圖：衛星沿著各自的軌道繞地球，離得最近的那一顆負責鎖定地面上的目標 */
export const OrbitTrack = createEffect<OrbitTrackParams>(() => import('./engine'), 'orbit-track')
