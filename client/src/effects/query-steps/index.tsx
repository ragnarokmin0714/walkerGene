'use client'

import { createEffect } from '../create-effect'
import type { QueryStepsParams } from './types'

/** 一句話兩種寫法：左邊的程式和右邊的 SQL 一步一步對著亮 */
export const QuerySteps = createEffect<QueryStepsParams>(() => import('./engine'), 'query-steps')
