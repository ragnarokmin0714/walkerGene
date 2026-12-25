'use client'

import { createEffect } from '../create-effect'
import type { TreeMapParams } from './types'

/** 市值地圖：越大塊占的份量越多，顏色是漲跌；怎麼排會跟著容器的形狀變 */
export const TreeMap = createEffect<TreeMapParams>(() => import('./engine'), 'tree-map')
