'use client'

import { createEffect } from '../create-effect'
import type { StrandSwarmParams } from './types'

/** 線束星團：上百條發光的線繞著中心飛，兩萬多顆塵埃沿著線飄 */
export const StrandSwarm = createEffect<StrandSwarmParams>(() => import('./engine'), 'strand-swarm')
