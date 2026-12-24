'use client'

import { createEffect } from '../create-effect'
import type { RunStepsParams } from './types'

/** 連勝階梯：贏一次往上一階，輸一次往下一階，右邊統計連續幾次 */
export const RunSteps = createEffect<RunStepsParams>(() => import('./engine'), 'run-steps')
