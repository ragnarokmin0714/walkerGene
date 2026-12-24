'use client'

import { createEffect } from '../create-effect'
import type { CandlesParams } from './types'

/** K 線：蠟燭、布林通道、兩條均線與成交量，最後一根會一直跳動 */
export const Candles = createEffect<CandlesParams>(() => import('./engine'), 'candles')
