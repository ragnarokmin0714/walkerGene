import { EXHIBITS, type Exhibit } from '@/content/exhibits'
import { CHARTS } from './charts'
import { SCOPES } from './scopes'
import { SHAPES } from './shapes'
import type { Display } from './define'

export interface Specimen extends Display {
  id: Exhibit
}

/** 少登記一件，TypeScript 會在這裡報錯 */
const DISPLAYS: Record<Exhibit, Display> = { ...CHARTS, ...SHAPES, ...SCOPES }

/** 特效室的展品，依輪盤上的順序 */
export const SPECIMENS: readonly Specimen[] = EXHIBITS.map((id) => ({ id, ...DISPLAYS[id] }))
