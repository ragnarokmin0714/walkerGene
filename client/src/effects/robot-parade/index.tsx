'use client'

import { createEffect } from '../create-effect'
import type { RobotParadeParams } from './types'

/** 機器人遊行：隊伍最前面走到哪裡，進度就到哪裡 */
export const RobotParade = createEffect<RobotParadeParams>(() => import('./engine'), 'robot-parade')
