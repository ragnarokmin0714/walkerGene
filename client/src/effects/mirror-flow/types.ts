export interface MirrorFlowParams {
  seed?: number
  speed?: number
  /** 上半與下半的名稱，寫在比例旁邊；不給就只寫比例 */
  labels?: { up?: string, down?: string }
}
