import { GITHUB } from './links.ts'
import type { Work } from '../types'

export const GAMEGENE: Work = {
  slug: 'gamegene',
  name: 'GameGene',
  kind: 'tool',
  wide: false,
  medium: ['Rust', 'egui'],
  summary: {
    'zh-TW': '單機遊戲用的記憶體掃描器：找出血量和金錢存在哪裡，再改掉或鎖住。',
    en: 'A memory scanner for single-player games: find where a value lives, then edit or freeze it.',
    ja: '一人用ゲームのためのメモリースキャナー。体力やお金がどこにあるかを見つけて、書き換えるか固定します。',
  },
  story: {
    'zh-TW': [
      '先輸入現在的數值掃一次，回遊戲讓它變動，再掃一次，位址就會越縮越少。找到的位址可以存成表格，下次不必重找。',
      '程式分成三塊：負責規則的核心、負責和作業系統打交道的平台層、負責畫面的介面。核心完全不呼叫作業系統，所以不用開真正的遊戲也能測試掃描邏輯。',
      '只給單機、離線的遊戲用。拿去改連線遊戲會違反服務條款，也會影響其他玩家。',
    ],
    en: [
      'Scan for the number you see, let it change in the game, scan again, and the list of addresses shrinks. What you find can be saved to a table, so there is no need to search again.',
      'It is split in three: a core that holds the rules, a platform layer that talks to the operating system, and the interface. The core never calls the system, so the scan logic can be tested without a real game.',
      'It is for single-player, offline games only. Using it on online games breaks their terms and affects other players.',
    ],
    ja: [
      '今の数値を入れて一度調べ、ゲームで変化させてからもう一度調べると、候補のアドレスが減っていきます。見つけたアドレスは表に保存でき、次から探し直す必要はありません。',
      'プログラムは三つに分かれています。規則を受け持つ中核、OS とやり取りする層、そして画面。中核は OS を一切呼ばないので、本物のゲームがなくても検索の仕組みをテストできます。',
      '一人用のオフラインゲーム専用です。オンラインゲームに使うと規約違反になり、ほかの人にも迷惑がかかります。',
    ],
  },
  details: {
    'zh-TW': [
      'Windows 和 Linux 都能用。',
      '看得懂 Unity 遊戲的型別資訊，可以直接找欄位名稱。',
      '也能編輯遊戲存在登錄檔或設定檔裡的 PlayerPrefs。',
    ],
    en: [
      'Runs on Windows and Linux.',
      'Reads the type information of Unity games, so fields can be found by name.',
      'Also edits the PlayerPrefs a game keeps outside its memory.',
    ],
    ja: [
      'Windows と Linux で使えます。',
      'Unity 製ゲームの型情報を読めるので、フィールド名で探せます。',
      'ゲームがレジストリや設定ファイルに置く PlayerPrefs も編集できます。',
    ],
  },
  notes: ['/proc/mem', 'cheat table'],
  images: [{
    id: 'gamegene-window',
    alt: {
      'zh-TW': 'GameGene 的主視窗，左邊是掃描結果，右邊是已存的位址表',
      en: 'The GameGene window, with scan results and the table of saved addresses',
      ja: 'GameGene のメインウィンドウ。左に検索結果、右に保存したアドレスの表',
    },
  }],
  source: `${GITHUB}/gameGene`,
}
