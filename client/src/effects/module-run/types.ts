export interface ModuleRunParams {
  /** 照順序裝的模組；isManual 是要指名才會裝的，跳過 */
  modules: readonly { name: string, isManual?: boolean }[]
  /** 三輪各打什麼指令：先看看、真的裝、再裝一次 */
  commands: readonly [string, string, string]
  /** 畫面上的字；沒給就不寫 */
  labels?: {
    /** 三輪裡，每個模組後面寫什麼 */
    results?: readonly [string, string, string]
    /** 每一輪的結尾，例如「改了 {count} 個」 */
    summary?: readonly [string, string, string]
  }
  speed?: number
}
