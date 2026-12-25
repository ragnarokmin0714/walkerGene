import { EXHIBIT_GROUPS, GROUPS, type Exhibit, type ExhibitGroup } from '@/content/exhibits'
import { CHARTS } from './charts'
import { FORMS } from './forms'
import { GAUGES } from './gauges'
import { MODELS } from './models'
import { PARTS } from './parts'
import type { Display } from './define'

export interface Specimen extends Display {
  id: Exhibit
  group: ExhibitGroup
}

/** 少登記一件，TypeScript 會在這裡報錯 */
const DISPLAYS: Record<Exhibit, Display> = { ...FORMS, ...MODELS, ...CHARTS, ...PARTS, ...GAUGES }

/** 特效室的展品，依輪盤上的順序 */
export const SPECIMENS: readonly Specimen[] = GROUPS.flatMap((group) =>
  EXHIBIT_GROUPS[group].map((id: Exhibit) => ({ id, group, ...DISPLAYS[id] })))
