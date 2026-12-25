'use client'

import { createEffect } from '../create-effect'
import type { ClassDiagramParams } from './types'

/** 類別圖：方塊是一種資料、裡面是它的欄位，光點沿著線從一個走到另一個 */
export const ClassDiagram = createEffect<ClassDiagramParams>(() => import('./engine'), 'class-diagram')
