import { BORROWBORNE } from './borrowborne.ts'
import { CHONKGENE } from './chonkgene.ts'
import { DOTFILES } from './dotfiles.ts'
import { GAMEGENE } from './gamegene.ts'
import { GLASSBLOCK } from './glassblock.ts'
import { GRAPHICGENE } from './graphicgene.ts'
import { REELGENE } from './reelgene.ts'
import type { Work, WorkKind } from '../types'

export const WORK_KINDS: readonly WorkKind[] = ['play', 'make', 'tool']

/**
 * 館藏，一件作品一個檔案。順序就是展品編號，軌道球與作品廳都照這個順序。
 * 字型腳本會直接用 Node 讀這裡，所以引用時要寫副檔名。
 */
export const WORKS: readonly Work[] = [
  BORROWBORNE, GRAPHICGENE, CHONKGENE, GAMEGENE, REELGENE, GLASSBLOCK, DOTFILES,
]

export const findWork = (slug: string): Work | undefined =>
  WORKS.find((work) => work.slug === slug)

/** 展品編號：WG.01、WG.02…，和入口軌道球上的數字一致 */
export const accession = (work: Work): string =>
  `WG.${String(WORKS.indexOf(work) + 1).padStart(2, '0')}`
