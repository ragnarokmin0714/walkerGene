'use client'

import { createEffect } from '../create-effect'
import type { PosteriorFanParams } from './types'

/** 預測扇：由量到的點推測整條走勢，越沒把握的地方扇形張得越開 */
export const PosteriorFan = createEffect<PosteriorFanParams>(() => import('./engine'), 'posterior-fan')
