'use client'

import { createEffect } from '../create-effect'
import type { NoiseSpectrumParams } from './types'

/** 雜訊頻譜：分清楚哪些相關是真的，哪些只是剛好湊巧 */
export const NoiseSpectrum = createEffect<NoiseSpectrumParams>(() => import('./engine'), 'noise-spectrum')
