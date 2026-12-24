'use client'

import { createEffect } from '../create-effect'
import type { TypewriterParams } from './types'

/** 打字機：一個字一個字打出來，打滿了就往上捲 */
export const Typewriter = createEffect<TypewriterParams>(() => import('./engine'), 'typewriter')
