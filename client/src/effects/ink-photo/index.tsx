'use client'

import { createEffect } from '../create-effect'
import type { InkPhotoParams } from './types'

/** 墨滴在紙上沿著纖維暈開，暈過的地方先變成黑白、再透出顏色；點哪裡就從哪裡換下一張 */
export const InkPhoto = createEffect<InkPhotoParams>(() => import('./engine'), 'ink-photo')
