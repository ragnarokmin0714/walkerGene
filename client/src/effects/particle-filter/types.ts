export interface ParticleFilterParams {
  seed?: number
  /** 幾顆粒子一起猜 */
  points?: number
  /** 看不見的那條線每一步晃多大，0.1 到 0.6 */
  sway?: number
  speed?: number
  /** 圖上的說明，每一句都可以省略 */
  labels?: {
    hidden?: string
    seen?: string
    /** 右下角：還有多少粒子派得上用場 */
    useful?: string
  }
}
