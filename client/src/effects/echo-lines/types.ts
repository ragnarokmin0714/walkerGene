export interface EchoLinesParams {
  /** #rrggbb */
  color?: string
  /** 留下幾層回聲 */
  echoes?: number
  speed?: number
  /** 線離左右邊緣多遠；大於 4 時，最前面的圓點才不會被切到 */
  inset?: number
  /** 每次取樣的值；預設是平滑起伏 */
  sample?: (time: number) => number
}
