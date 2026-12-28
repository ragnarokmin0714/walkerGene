export interface OrbitNebulaParams {
  seed?: number
  /** 幾條白色軌道，0 到 14 */
  orbits?: number
  /** 幾顆塵埃，1000 到 40000 */
  dust?: number
  speed?: number
  /** 外圈有幾個編號，0 到 12 */
  probes?: number
}
