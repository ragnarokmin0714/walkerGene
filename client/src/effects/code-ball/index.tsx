'use client'

import { createEffect } from '../create-effect'
import type { CodeBallParams } from './types'

/** 程式球：整個專案的函式、類別與它們的關係，擠成一顆慢慢轉的球 */
export const CodeBall = createEffect<CodeBallParams>(() => import('./engine'), 'code-ball')
