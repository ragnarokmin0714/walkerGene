'use client'

import { createEffect } from '../create-effect'
import type { FormulaTreeParams } from './types'

/** 公式樹：讓公式一代一代配種，看它是不是只會背答案 */
export const FormulaTree = createEffect<FormulaTreeParams>(() => import('./engine'), 'formula-tree')
