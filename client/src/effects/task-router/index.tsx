'use client'

import { createEffect } from '../create-effect'
import type { TaskRouterParams } from './types'

/** 派工線路：左邊的工作沿著曲線送到右邊適合的地方 */
export const TaskRouter = createEffect<TaskRouterParams>(() => import('./engine'), 'task-router')
