'use client'

import { createEffect } from '../create-effect'
import type { CardLinksParams } from './types'

/** 牽線牌桌：游標把牌一張一張換位置，牌之間的線跟著彎。畫的是深色的線，要放在淺色的底上 */
export const CardLinks = createEffect<CardLinksParams>(() => import('./engine'), 'card-links')
