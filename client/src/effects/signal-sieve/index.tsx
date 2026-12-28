'use client'

import { createEffect } from '../create-effect'
import type { SignalSieveParams } from './types'

/** 篩訊號：一次測很多個，分出真的有用和只是運氣好的 */
export const SignalSieve = createEffect<SignalSieveParams>(() => import('./engine'), 'signal-sieve')
