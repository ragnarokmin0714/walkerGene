export interface ParadeLane {
  name: string
  /** 走到哪裡，0 到 1 */
  value: number
}

export interface RobotParadeParams {
  seed?: number
  /** 最多四條路；不給就三條路各走一段 */
  lanes?: readonly ParadeLane[]
  /** 一條路上最多幾個機器人，1 到 14 */
  robots?: number
  speed?: number
}
