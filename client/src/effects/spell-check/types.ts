export interface Spell {
  /** 一開始寫的，編譯不過 */
  code: readonly string[]
  /** 編譯器說了什麼，斷在第幾行（從 0 開始） */
  error: { code: string, text: string, line: number }
  /** 第幾行換成什麼；isNew 是在那一行前面多插一行 */
  fix: { line: number, text: string, isNew?: boolean }
}

export interface SpellCheckParams {
  spells: readonly Spell[]
  /** 畫面上的字；沒給就不寫 */
  labels?: {
    file?: string
    /** 下面三格：寫、編譯、開門 */
    steps?: readonly [string, string, string]
    passed?: string
  }
  speed?: number
}
