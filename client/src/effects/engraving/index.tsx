'use client'

import { createEffect } from '../create-effect'
import type { EngravingParams } from './types'

/** 銅版畫：一座圓頂講堂，明暗全靠刻線的粗細 */
export const Engraving = createEffect<EngravingParams>(() => import('./engine'), 'engraving')
