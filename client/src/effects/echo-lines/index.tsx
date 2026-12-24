'use client'

import { createEffect } from '../create-effect'
import type { EchoLinesParams } from './types'

/** 回聲線：線往前走，剛剛的樣子一層一層留在後面 */
export const EchoLines = createEffect<EchoLinesParams>(() => import('./engine'), 'echo-lines')
