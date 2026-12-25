'use client'

import { createEffect } from '../create-effect'
import type { SignalScopeParams } from './types'

/** 訊號儀：扇形掃描、波形、方位盤。兩條方位線慢慢靠攏，交會的地方就是訊號來源 */
export const SignalScope = createEffect<SignalScopeParams>(() => import('./engine'), 'signal-scope')
