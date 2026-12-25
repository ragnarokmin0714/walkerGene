'use client'

import { createEffect } from '../create-effect'
import type { TerminalFarmParams } from './types'

/** 終端機牆：二十個小終端機各做各的，狀態用顏色區分 */
export const TerminalFarm = createEffect<TerminalFarmParams>(() => import('./engine'), 'terminal-farm')
