'use client'

import { createEffect } from '../create-effect'
import type { FiberTorusParams } from './types'

/** 纖維環：幾千根纖維織成一個厚厚的環，外面插滿細針 */
export const FiberTorus = createEffect<FiberTorusParams>(() => import('./engine'), 'fiber-torus')
