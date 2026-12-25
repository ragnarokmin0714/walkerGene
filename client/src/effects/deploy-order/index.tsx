'use client'

import { createEffect } from '../create-effect'
import type { DeployOrderParams } from './types'

/** 部署順序：先做不需要別人的，再一層一層往上；正在做的那個會亮起來 */
export const DeployOrder = createEffect<DeployOrderParams>(() => import('./engine'), 'deploy-order')
