'use client'

import { createEffect } from '../create-effect'
import type { InkLettersParams } from './types'

/** 一灘墨裂成許多墨滴，黏在一起聚成字；打散之後又慢慢聚回來 */
export const InkLetters = createEffect<InkLettersParams>(() => import('./engine'), 'ink-letters')
