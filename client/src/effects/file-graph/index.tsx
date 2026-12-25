'use client'

import { createEffect } from '../create-effect'
import type { FileGraphParams } from './types'

/** 檔案星圖：一千多個檔案長成八團星雲，鏡頭在資料夾之間移動。畫的是深色的線，要放在淺色的底上 */
export const FileGraph = createEffect<FileGraphParams>(() => import('./engine'), 'file-graph')
