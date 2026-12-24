'use client'

import { createEffect } from '../create-effect'
import type { SparkFlightParams } from './types'

/** 飛行火花：拖著尾巴的光點飛到圓圈上，圓圈發熱再慢慢冷卻 */
export const SparkFlight = createEffect<SparkFlightParams>(() => import('./engine'), 'spark-flight')
