/** 同一種高度與傾角的一群衛星 */
export interface Shell {
  /** swarm：密密麻麻的小點；beacon：會和城市連線的導航衛星；station：加框的太空站 */
  kind: 'swarm' | 'beacon' | 'station'
  /** 幾個軌道面，每一面幾顆 */
  planes: number
  perPlane: number
  /** 離地幾公里 */
  altitude: number
  /** 軌道面和赤道夾幾度 */
  inclination: number
  /** 軌道面只排半圈：繞過兩極的軌道，排滿一圈會重複 */
  half?: boolean
  color: string
  /** 尾巴是幾秒前的位置 */
  trail: number
  /** 畫在幾倍地球半徑的地方；太高的軌道拉近一點才放得下 */
  reach: number
}

/** 五個真實星座公開的軌道面數、顆數、高度與傾角 */
export const SHELLS: readonly Shell[] = [
  { kind: 'swarm', planes: 72, perPlane: 22, altitude: 550, inclination: 53, color: '#a78bfa', trail: 75, reach: 1.075 },
  { kind: 'swarm', planes: 12, perPlane: 49, altitude: 1200, inclination: 87.9, half: true, color: '#4dd8ea', trail: 85, reach: 1.15 },
  { kind: 'beacon', planes: 3, perPlane: 8, altitude: 23222, inclination: 56, color: '#ffd24d', trail: 1500, reach: 1.66 },
  { kind: 'beacon', planes: 6, perPlane: 4, altitude: 20180, inclination: 55, color: '#5fe3a1', trail: 1300, reach: 1.52 },
  { kind: 'station', planes: 1, perPlane: 1, altitude: 420, inclination: 51.6, color: '#ff6b8f', trail: 240, reach: 1.06 },
]
