'use client'

import { createEffect } from '../create-effect'
import type { CodeDialParams } from './types'

/** 密碼轉盤：代號決定八個缺口停在哪裡，開鎖時全部轉到正上方。只給緋紅構成的登入頁用 */
export const CodeDial = createEffect<CodeDialParams>(() => import('./engine'), 'code-dial')
