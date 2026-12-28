import type { Point } from '../core/types'

/** 設計稿的大小，和地面的高度 */
export const [WIDTH, HEIGHT, GROUND] = [860, 560, 512]
/** 樹從哪裡長出來 */
export const ROOT: Point = [608, GROUND + 4]
/** 握傘的手；傘繞著這裡歪 */
export const HAND: Point = [262, 372]
/** 傘面：頂點離手多遠、半個寬、多高 */
export const UMBRELLA = { reach: 158, half: 104, tall: 54 }
export const COAL = '#101113'
