'use client'

import { createEffect } from '../create-effect'
import type { ModuleRunParams } from './types'

/** 模組一個一個裝：先看會做什麼、真的裝、再裝一次什麼都不改。底是深色的小終端機 */
export const ModuleRun = createEffect<ModuleRunParams>(() => import('./engine'), 'module-run')
