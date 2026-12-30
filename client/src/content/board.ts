import type { Point } from '@/effects/core/types'
import type { ModuleRunParams } from '@/effects/module-run/types'
import type { Spell } from '@/effects/spell-check/types'

/** 團隊看板上每件作品的顏色，照館藏順序；和 looks/board.css 裡 data-tint 的 --tone 相同，畫布讀不到 CSS */
export const TONES = ['#cf2aa8', '#3a8220', '#2f7ba6', '#7a0d28', '#1c805d', '#9450dc', '#a3441c'] as const

/** 每件作品在館藏星圖上的位置，照館藏順序；從 -1 到 1，左上角留給圖例 */
export const SPOTS: readonly Point[] = [
  [0.32, -0.56], [0.76, -0.44], [-0.24, 0.46], [-0.14, -0.56], [0.34, 0.46], [0.76, 0.34], [-0.7, 0.4],
]

/** 牆上有自己的特效和說明的作品 */
const WALL_SLUGS = ['borrowborne', 'graphicgene', 'chonkgene', 'gamegene', 'reelgene', 'glassblock', 'dotfiles'] as const

export const hasWallText = (slug: string): slug is typeof WALL_SLUGS[number] => WALL_SLUGS.some((known) => known === slug)

/** Borrowborne 第一區的兩道謎題，和真的 rustc 會說的話 */
export const SPELLS: readonly Spell[] = [
  {
    code: ['fn fill_lantern() -> u32 {', '    let oil = 10;', '    oil = oil + 5;', '    oil', '}'],
    error: { code: 'E0384', text: 'cannot assign twice to immutable variable `oil`', line: 2 },
    fix: { line: 1, text: '    let mut oil = 10;' },
  },
  {
    code: ['fn real_age() -> u32 {', '    let age = "17";', '    age + 1', '}'],
    error: { code: 'E0369', text: 'cannot add `{integer}` to `&str`', line: 2 },
    fix: { line: 2, text: '    let age: u32 = 17;', isNew: true },
  },
]

const manual = (name: string) => ({ name, isManual: true })

/** dotfiles 的模組，照執行順序；isManual 的不會跟著 --all 一起裝 */
export const MODULES: ModuleRunParams['modules'] = [
  { name: 'packages' }, manual('pro'), { name: 'shell' }, { name: 'maint' }, manual('sudo'), { name: 'claude' },
  { name: 'podman' }, { name: 'node' }, { name: 'python' }, { name: 'go' }, manual('devtest'), manual('rclone'),
  manual('gamedev'), manual('postgres'), manual('redis'), manual('network'), manual('firewall'), manual('https'), manual('iso'),
]

/** 三輪各打什麼：先看看、真的裝、再裝一次 */
export const COMMANDS: ModuleRunParams['commands'] = ['./install.sh -n --all', './install.sh -y --all', './install.sh -y --all']
