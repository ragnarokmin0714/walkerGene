'use client'

import { createEffect } from '../create-effect'
import type { ChalkPhotoParams } from './types'

/** 照片先用粉筆描出輪廓，再一筆一筆把顏色抹上去；指到或點到就重畫一次 */
export const ChalkPhoto = createEffect<ChalkPhotoParams>(() => import('./engine'), 'chalk-photo')
