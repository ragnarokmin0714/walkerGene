'use client'

import { createEffect } from '../create-effect'
import type { SpellCheckParams } from './types'

/** 咒語檢查：寫下一段程式，編譯不過就改，改對了門才會開。畫的是深色的線，要放在淺色的底上 */
export const SpellCheck = createEffect<SpellCheckParams>(() => import('./engine'), 'spell-check')
