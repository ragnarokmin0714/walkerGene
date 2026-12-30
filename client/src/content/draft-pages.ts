import type { DraftLook } from './drafts'
import type { PhotoId } from './photos'
import type { FootPrintsParams, Road } from '../effects/foot-prints/types'
import type { Localized } from '../i18n/routing'

/** 首頁以外的四頁，順序和選單一樣，也是網址的最後一段 */
export const DRAFT_PAGES = ['gallery', 'shopping', 'qa', 'login'] as const

export type DraftPage = (typeof DRAFT_PAGES)[number]

/** 當年的圖只畫了首頁；這四頁是 2026 年順著同一種風格設計的 */
export const PAGE_TITLES: Readonly<Record<DraftPage, Localized>> = {
  gallery: { 'zh-TW': '藝廊', en: 'Gallery', ja: 'ギャラリー' },
  shopping: { 'zh-TW': '商店', en: 'Shop', ja: 'ショップ' },
  qa: { 'zh-TW': '問與答', en: 'Q&A', ja: 'Q&A' },
  login: { 'zh-TW': '登入', en: 'Login', ja: 'ログイン' },
}

export const PAGE_DESCRIPTIONS: Readonly<Record<DraftLook, Readonly<Record<DraftPage, Localized>>>> = {
  red: {
    gallery: {
      'zh-TW': '十二張歪歪掛著的照片。挑一張，現在這一張就會碎開，露出你挑的。',
      en: 'Twelve photos hung crooked. Pick one, and the photo on show shatters to reveal it.',
      ja: '斜めに掛かった十二枚の写真。一枚選ぶと、いまの写真が割れて、選んだ一枚が現れます。',
    },
    shopping: {
      'zh-TW': '一道從來沒有拉開過的鐵捲門。拉得起來，架上的東西只能看，不賣。',
      en: 'A roller shutter that never went up. You can raise it now, but what is on the shelves is only for looking at.',
      ja: '一度も上がったことのないシャッター。いまは上げられます。棚のものは見るだけで、売り物ではありません。',
    },
    qa: {
      'zh-TW': '寫在黑板上的問與答：選一題，粉筆就把答案寫出來。',
      en: 'Questions and answers on a blackboard. Pick a question and the chalk writes the answer.',
      ja: '黒板の Q&A。質問を選ぶと、チョークが答えを書きます。',
    },
    login: {
      'zh-TW': '八圈的密碼轉盤。代號決定每一圈的缺口停在哪裡，全部對齊才會開。',
      en: 'A lock with eight rings. Your code decides where each gap rests, and it opens when they all line up.',
      ja: '八重のダイヤル錠。コードがそれぞれの切れ目の位置を決め、全部そろうと開きます。',
    },
  },
  white: {
    gallery: {
      'zh-TW': '十二張褪成灰色的照片。抽一張出來，墨會把它暈開，顏色就回來了。',
      en: 'Twelve photos faded to grey. Draw one out, and ink spreads until its colours return.',
      ja: '灰色にあせた十二枚の写真。一枚抜き出すと、墨がにじんで色が戻ります。',
    },
    shopping: {
      'zh-TW': '把作品裝進信封，收據會一行一行印出來。合計永遠是 0。',
      en: 'Slip the works into envelopes and a receipt prints line by line. The total is always 0.',
      ja: '作品を封筒に入れると、レシートが一行ずつ印刷されます。合計はいつも 0 です。',
    },
    qa: {
      'zh-TW': '疊在一起的紙條。點哪裡，墨就從哪裡暈開，答案寫在墨上。',
      en: 'A pile of paper slips. Ink spreads from where you press, and the answer is written on it.',
      ja: '重なった紙の短冊。押したところから墨がにじみ、その上に答えが浮かびます。',
    },
    login: {
      'zh-TW': '寫下名字，墨滴就聚成那幾個字。',
      en: 'Write your name, and drops of ink gather into its letters.',
      ja: '名前を書くと、墨のしずくが集まってその文字になります。',
    },
  },
}

/** 兩個藝廊的十二張；前面幾張和首頁一樣，後面是只有這裡才有的 */
export const GALLERY_PHOTOS = {
  red: [
    'beach-huts', 'cyan-car', 'bay-sunset', 'lavender', 'pelican', 'bulldog',
    'hill-castle', 'snow-bike', 'barrels', 'thorn-tree', 'sun-lantern', 'autumn-maples',
  ],
  white: [
    'red-house', 'white-city', 'strand', 'river-dusk', 'snow-bike', 'beached-boat',
    'sheep', 'blue-window', 'snow-walker', 'misty-cliffs', 'ice-drop', 'birches',
  ],
} as const satisfies Record<DraftLook, readonly PhotoId[]>

/** 素白行跡每一頁的光路；從自己的籤頁出發，所以五條都不一樣。數字是離籤頁幾個頁寬 */
export const LIGHT_ROADS: Readonly<Record<DraftPage | 'home', Road>> = {
  // 停在關於的前面，文字才不會跨在路的邊上
  home: {
    wall: 'left',
    wide: [[0.2, 0.66], [0.62, 1], [1.04, 1.36], [1.4, 1.68]],
    narrow: [[0.24, 1.1], [1.5, 2.3], [2.7, 3.4], [3.8, 4.5], [4.8, 5.4], [6, 6.5]],
  },
  gallery: { wall: 'right', wide: [[0.1, 0.24], [0.26, 0.46], [0.5, 0.7]], narrow: [[0.3, 0.9], [1.2, 1.9], [2.2, 2.9]], repeats: true },
  shopping: { wall: 'left', wide: [[0.12, 0.34], [0.42, 0.68]], narrow: [[0.3, 1.1], [1.5, 2.3], [2.7, 3.5]], repeats: true },
  qa: { wall: 'right', wide: [[0.06, 0.16], [0.2, 0.34], [0.38, 0.54]], narrow: [[0.2, 0.7], [1, 1.5], [1.8, 2.3]], repeats: true },
  login: { wall: 'right', wide: [[0.08, 0.24], [0.3, 0.62]], narrow: [[0.2, 0.8], [1.1, 1.8]], repeats: true },
}

/** 白紙那個版本的腳印：佔整頁的比例，一樣從選單走到底，碰到文字就跳過去。手機排成一欄，走另一條 */
export const FOOT_PATHS: Readonly<Record<DraftPage | 'home', FootPrintsParams>> = {
  home: {
    path: [
      [0.33, 0.035], [0.24, 0.075], [0.08, 0.12], [0.3, 0.27], [0.5, 0.315], [0.72, 0.345], [0.93, 0.42], [0.95, 0.58],
      [0.8, 0.66], [0.4, 0.72], [0.29, 0.77], [0.31, 0.86], [0.62, 0.872], [0.95, 0.885], [0.95, 0.99],
    ],
    avoid: '.white-title, .white-hint, .white-about li, .white-about p, .ink-word button',
    narrow: [[0.8, 0.06], [0.2, 0.1], [0.06, 0.2], [0.5, 0.3], [0.95, 0.36], [0.9, 0.5], [0.1, 0.56], [0.05, 0.7], [0.9, 0.76], [0.94, 0.9]],
  },
  gallery: {
    path: [[0.3, 0.05], [0.12, 0.2], [0.05, 0.45], [0.16, 0.7], [0.5, 0.94], [0.95, 0.97]],
    avoid: '.white-title, .white-hint, .ink-sheets button',
    narrow: [[0.8, 0.06], [0.1, 0.14], [0.5, 0.5], [0.92, 0.75], [0.5, 0.97]],
  },
  shopping: {
    path: [[0.4, 0.05], [0.2, 0.16], [0.62, 0.3], [0.66, 0.62], [0.9, 0.8], [0.7, 0.97]],
    avoid: '.white-title, .white-hint, .envelope, .receipt',
    narrow: [[0.8, 0.05], [0.1, 0.1], [0.5, 0.5], [0.9, 0.7], [0.4, 0.98]],
  },
  qa: {
    path: [[0.35, 0.06], [0.6, 0.2], [0.93, 0.36], [0.88, 0.62], [0.95, 0.8], [0.6, 0.97]],
    avoid: '.white-title, .white-hint, .ink-slip',
    narrow: [[0.8, 0.06], [0.1, 0.12], [0.5, 0.5], [0.94, 0.8], [0.5, 0.98]],
  },
  login: {
    path: [[0.3, 0.08], [0.08, 0.28], [0.1, 0.62], [0.35, 0.8], [0.55, 0.95], [0.95, 0.9]],
    avoid: '.white-title, .white-hint, .ink-sign, .ink-word',
    narrow: [[0.8, 0.08], [0.1, 0.16], [0.06, 0.6], [0.9, 0.8], [0.5, 0.97]],
  },
}
