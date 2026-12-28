'use client'

import { createEffect } from '../create-effect'
import type { BlockStreamParams } from './types'

/** 疊塊河：方塊從管子掉下來疊成一根，疊好就往右推，換下一根 */
export const BlockStream = createEffect<BlockStreamParams>(() => import('./engine'), 'block-stream')
