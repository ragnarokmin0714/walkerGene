'use client'

import { createEffect } from '../create-effect'
import type { FlowBucketsParams } from './types'

/** 量桶：每裝滿一桶算一次帳，買賣越一面倒警報越高 */
export const FlowBuckets = createEffect<FlowBucketsParams>(() => import('./engine'), 'flow-buckets')
