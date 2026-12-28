'use client'

import { createEffect } from '../create-effect'
import type { ForecastRaceParams } from './types'

/** 預測比賽：幾種猜法和「跟今天一樣」比誰差得少 */
export const ForecastRace = createEffect<ForecastRaceParams>(() => import('./engine'), 'forecast-race')
