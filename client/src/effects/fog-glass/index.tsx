'use client'

import { createEffect } from '../create-effect'
import type { FogGlassParams } from './types'

/** 起霧的圓玻璃：滑過的地方看得清楚，過一會兒又起霧，抹開的水會往下流 */
export const FogGlass = createEffect<FogGlassParams>(() => import('./engine'), 'fog-glass')
