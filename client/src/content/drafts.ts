import type { PhotoId } from './photos'
import type { Restoration } from './restorations'
import type { HudMark } from '../effects/hud-field/types'
import type { Localized } from '../i18n/routing'

/** 最下面「About us」的兩欄：左邊一行一行的資料，右邊的說明 */
interface DraftText {
  who: Localized<readonly string[]>
  about: Localized<readonly string[]>
}

/** 兩個設計，也是網址的一段；red 是緋紅構成，white 是素白行跡 */
export type DraftLook = 'red' | 'white'

/** 當年的圖沒有名字，這兩個是 2026 年照畫面的特徵取的 */
export const DRAFT_NAMES: Readonly<Record<DraftLook, Localized>> = {
  red: { 'zh-TW': '緋紅構成', en: 'Crimson Construction', ja: '緋の構成' },
  white: { 'zh-TW': '素白行跡', en: 'White Traces', ja: '白の足跡' },
}

/** 緋紅構成：一片一片敲碎的四張，和黑板上的六張 */
export const RED_PHOTOS = {
  work: ['beach-huts', 'cyan-car', 'bay-sunset', 'lavender'],
  daily: ['pelican', 'bulldog', 'hill-castle', 'snow-bike', 'barrels', 'thorn-tree'],
} as const satisfies Record<string, readonly PhotoId[]>

/** 素白行跡：大圖輪流暈開的四張，和沿著腳印排的四張 */
export const WHITE_PHOTOS = {
  work: ['red-house', 'white-city', 'strand', 'river-dusk'],
  daily: ['snow-bike', 'beached-boat', 'sheep', 'blue-window'],
} as const satisfies Record<string, readonly PhotoId[]>

/** 白色儀器散在整頁的哪裡；照圖上的位置 */
export const HUD_MARKS: readonly HudMark[] = [
  { kind: 'sight', x: 0.95, y: 0.03, size: 90, drift: 0.2 },
  { kind: 'rings', x: 0.09, y: 0.33, size: 96, drift: 0.12 },
  { kind: 'panel', x: 0.2, y: 0.325, size: 360 },
  { kind: 'circuit', x: 0.68, y: 0.3, size: 420, drift: 0.08 },
  { kind: 'rings', x: 0.05, y: 0.46, size: 110, drift: 0.2 },
  { kind: 'wave', x: 0.03, y: 0.76, size: 300 },
  { kind: 'rings', x: 0.95, y: 0.69, size: 120, drift: 0.15 },
  { kind: 'sight', x: 0.9, y: 0.82, size: 100, drift: 0.1 },
  { kind: 'rings', x: 0.97, y: 0.93, size: 190, drift: 0.05 },
]

/** 兩張設計稿用同一個標誌，顏色各自照圖上的換；素白的那張圖上看不到六角形 */
const RED_LOGO: Localized = {
  'zh-TW': '左上角的標誌是當年自己畫的原圖，六角形、潑墨和字照設計稿上的顏色換過。',
  en: 'The logo is the original artwork, with its hexagons, ink and letters recoloured to match the design.',
  ja: '左上のロゴは当時自分で描いた原画です。六角形、墨、文字の色はデザイン画に合わせています。',
}

const WHITE_LOGO: Localized = {
  'zh-TW': '左上角的標誌是當年自己畫的原圖，照設計稿拿掉六角形，只留潑墨和字，顏色也照圖上的換過。',
  en: 'The logo is the original artwork; as in the design, the hexagons are gone and only the ink and the letters remain, recoloured to match.',
  ja: '左上のロゴは当時自分で描いた原画です。デザイン画のとおり六角形を外して墨と文字だけにし、色も合わせています。',
}

export const RED_DRAFT: Restoration = {
  title: { 'zh-TW': '緋紅構成・WalkerGene 首頁設計提案', en: 'Crimson Construction, a WalkerGene home page design', ja: '緋の構成・WalkerGene トップページ案' },
  date: '2018',
  description: {
    'zh-TW': '作品集附件裡一張沒有做出來的首頁設計，2026 年照著圖做成真的網頁：敲得碎的照片、寫得上去的黑板、跟著捲動轉的儀器。',
    en: 'A home page design that never left a portfolio’s appendix, built from the picture in 2026: photos that shatter, a blackboard to write on, instruments that turn as you scroll.',
    ja: '作品集の付録に残っていた、作られなかったトップページのデザイン。2026 年に絵のとおりウェブページにしました。割れる写真、書ける黒板、スクロールで回る計器。',
  },
  kept: {
    'zh-TW': ['暗紅色的底、黑色的歪框、粗白邊，和每一塊的位置。', '剪紙字的標題、白色的科技線條、木框黑板、下面的梯形說明。', RED_LOGO['zh-TW']],
    en: ['The dark red ground, the crooked black frames with thick white edges, and where each block sits.', 'The cut-out headings, white technical line work, wooden blackboard and trapezoid text panel.', RED_LOGO.en],
    ja: ['暗い赤の地、ゆがんだ黒い枠と太い白縁、それぞれの配置。', '切り紙の見出し、白いテクニカルな線画、木枠の黒板、下の台形の説明。', RED_LOGO.ja],
  },
  changed: {
    'zh-TW': [
      '圖上的照片是別的攝影師的作品，全部換成 CC0 或公有領域的照片，出處列在下面。',
      '圖上的說明文字、地址、電話和信箱都沒有搬過來，文字重新寫過。',
      '所有的動態都是新做的，原本只是一張圖；手機的排法也是新的。',
      '圖上只畫了首頁。藝廊、商店、問與答和登入四頁，還有作品的名稱，都是 2026 年加的。',
      '標題的字型換成免費的 Bowlby One SC。',
    ],
    en: [
      'The photos in the picture were another photographer’s work. All are replaced by CC0 or public domain ones, credited below.',
      'The text, address, phone number and mailbox in the picture were left out. The words here are new.',
      'Everything that moves is new, since the original was a still picture. So is the phone layout.',
      'The picture shows the home page only. The gallery, shop, Q&A and login pages were added in 2026, and so was the title of the work.',
      'Headings use the free typeface Bowlby One SC.',
    ],
    ja: [
      '絵の中の写真は別の写真家の作品だったので、すべて CC0 かパブリックドメインの写真に替えました。出典は下に載せています。',
      '絵にあった説明文、住所、電話番号、メールは載せず、文章は書き直しました。',
      '動きはすべて新しく作りました。元は一枚の絵です。スマートフォンの配置も新しいものです。',
      '絵にあったのはトップページだけです。ギャラリー、ショップ、Q&A、ログインの四ページと作品名は、2026 年に加えました。',
      '見出しの書体は、無料の Bowlby One SC に替えました。',
    ],
  },
}

export const WHITE_DRAFT: Restoration = {
  title: { 'zh-TW': '素白行跡・WalkerGene 首頁設計提案', en: 'White Traces, a WalkerGene home page design', ja: '白の足跡・WalkerGene トップページ案' },
  date: '2018',
  description: {
    'zh-TW': '和〈緋紅構成〉同時畫的另一張首頁設計，2026 年做成真的網頁：按下籤頁，燈先關掉，一道光從那裡射出來，在頁邊折返，照亮一路的照片和腳印。也可以切換成開著燈的白紙版本。',
    en: 'The other home page design drawn alongside Crimson Construction, built in 2026: press a tab and the lights go out, then a beam leaves that tab, folds at the edges of the page and lights the photos and footprints along the way. A version with the lights on, all white paper, is one switch away.',
    ja: '「緋の構成」と同じときに描いた、もう一枚のトップページのデザイン。2026 年にウェブページにしました。見出し札を押すと明かりが消え、そこから射した光がページの端で折り返し、写真と足あとを照らしていきます。明かりのついた、白い紙の版にも切り替えられます。',
  },
  kept: {
    'zh-TW': ['從 Home 籤頁一路折下來的白路和路上的腳印、籤頁一樣的選單，和每一塊的位置。', '霧裡的人影、長椅和傘、枯樹、墨漬，照片是黑白裡唯一的顏色。', WHITE_LOGO['zh-TW']],
    en: ['The white road that folds its way down from the Home tab, the footprints on it, the tab-like menu, and where each block sits.', 'The figures in the fog, the bench and umbrella, the bare tree, the ink blot, and photos as the only colour in a black and white page.', WHITE_LOGO.en],
    ja: ['Home の見出し札から折れながら下る白い道と足あと、見出し札のようなメニュー、それぞれの配置。', '霧の中の人影、ベンチと傘、枯れ木、墨のしみ。白黒の中で、色があるのは写真だけです。', WHITE_LOGO.ja],
  },
  changed: {
    'zh-TW': [
      '圖上的照片是別的攝影師的作品，全部換成 CC0 或公有領域的照片，出處列在下面。',
      '人影、長椅、樹和腳印都是重新畫的；樹、雨、霧和墨由程式即時產生。',
      '圖上的說明文字、地址、電話和信箱都沒有搬過來，文字重新寫過。',
      '圖上只畫了首頁，路也只有一條。其他四頁和它們的路、照片上的句子，還有作品的名稱，都是 2026 年加的。',
      '做了兩個版本：「光路」照當年的構想，先關燈再讓光走；「白紙」照圖上的樣子，一直亮著，摺痕上只有腳印在走。最上面可以切換。',
      '所有的動態和手機的排法都是新做的；標題的字型換成免費的 Michroma。',
    ],
    en: [
      'The photos in the picture were another photographer’s work. All are replaced by CC0 or public domain ones, credited below.',
      'The figures, bench, tree and footprints are redrawn. Tree, rain, fog and ink are generated live by code.',
      'The text, address, phone number and mailbox in the picture were left out. The words here are new.',
      'The picture shows the home page only, with one road. The other four pages and their roads, the lines on the photos and the title of the work were added in 2026.',
      'There are two versions. Light follows the idea of the time: lights out first, then the beam. Paper follows the picture: always bright, with only footprints crossing the folds. Switch between them at the top.',
      'Everything that moves, and the phone layout, is new. Headings use the free typeface Michroma.',
    ],
    ja: [
      '絵の中の写真は別の写真家の作品だったので、すべて CC0 かパブリックドメインの写真に替えました。出典は下に載せています。',
      '人影、ベンチ、木、足あとは描き直しました。木、雨、霧、墨はプログラムがその場で作っています。',
      '絵にあった説明文、住所、電話番号、メールは載せず、文章は書き直しました。',
      '絵にあったのはトップページだけで、道も一本でした。ほかの四ページとその道、写真に添えた言葉、作品名は、2026 年に加えました。',
      '版は二つあります。「光」は当時の構想のとおり、明かりを消してから光が進みます。「紙」は絵のとおり、ずっと明るいまま、折り目の上を足あとだけが歩きます。いちばん上で切り替えられます。',
      '動きとスマートフォンの配置はすべて新しいものです。見出しの書体は、無料の Michroma に替えました。',
    ],
  },
}

export const RED_TEXT = {
  who: {
    'zh-TW': [
      '行者基因 WalkerGene',
      '首頁設計提案〈緋紅構成〉',
      '約 2018 年 8、9 月畫的',
      '做成網頁於 2026 年',
    ],
    en: [
      'WalkerGene',
      'Crimson Construction, a home page design',
      'Drawn around August or September 2018',
      'Built in 2026',
    ],
    ja: [
      '行者基因 WalkerGene',
      'トップページ案「緋の構成」',
      '2018 年 8〜9 月ごろに作画',
      '2026 年に実装',
    ],
  },
  about: {
    'zh-TW': [
      '這張首頁當年只畫成一張圖，收在作品集的附件裡。',
      '歪斜的框、剪紙字、白色儀器和黑板都照圖上的位置排。圖不會動，所以照片敲得碎、黑板寫得上去、儀器會跟著你捲動，都是後來加的。',
      '儀器上的數字沒有一個是假的：捲到哪裡、滑鼠在哪裡、畫面多大。',
    ],
    en: [
      'This home page was only ever a picture, filed in the appendix of a portfolio.',
      'The crooked frames, cut-out letters, white instruments and blackboard sit where the picture has them. A picture does not move, so the breaking photos, the board you can write on and the instruments that follow your scrolling came later.',
      'Not one number on the instruments is made up: how far you have scrolled, where your mouse is, how big your screen is.',
    ],
    ja: [
      'このトップページは、当時は一枚の絵のまま、作品集の付録に収まっていました。',
      'ゆがんだ枠、切り紙の文字、白い計器、黒板は、絵のとおりの場所に置いています。絵は動かないので、割れる写真、書ける黒板、スクロールについてくる計器は、あとから加えたものです。',
      '計器の数字に作りものは一つもありません。どこまでスクロールしたか、マウスがどこにあるか、画面がどれくらいの大きさか。',
    ],
  },
} as const satisfies DraftText

export const WHITE_TEXT = {
  who: {
    'zh-TW': [
      '行者基因 WalkerGene',
      '首頁設計提案〈素白行跡〉',
      '約 2018 年 8、9 月畫的',
      '做成網頁於 2026 年',
    ],
    en: [
      'WalkerGene',
      'White Traces, a home page design',
      'Drawn around August or September 2018',
      'Built in 2026',
    ],
    ja: [
      '行者基因 WalkerGene',
      'トップページ案「白の足跡」',
      '2018 年 8〜9 月ごろに作画',
      '2026 年に実装',
    ],
  },
  about: {
    'zh-TW': [
      '和〈緋紅構成〉同時畫的另一張首頁，同樣沒有做出來。',
      '當時想的是：按下一個籤頁，就有一條白色的路從那裡折射出來，用黑白的光把照片的故事一張一張帶出來。圖上只畫得出路，光是這一次才加上去的。',
      '每一個籤頁的路都不一樣，你捲到哪裡，就走到哪裡。最上面可以換版本：「光路」是關了燈看光，「白紙」是開著燈看紙。',
    ],
    en: [
      'The other home page drawn alongside Crimson Construction, and never built either.',
      'The idea was this: press a tab, and a white road reflects out of it, black and white light leading out the story in the photos one by one. A picture could only show the road. The light came this time.',
      'Every tab has a road of its own, and it goes as far as you scroll. The switch at the top changes the version: Light turns the lights off to watch the beam, Paper keeps them on to show the sheets.',
    ],
    ja: [
      '「緋の構成」と同じときに描いた、もう一枚のトップページ。こちらも作られないままでした。',
      '考えていたのはこうです。見出し札を一つ押すと、そこから白い道が折れながら射し、白黒の光が写真の物語を一枚ずつ連れ出す。絵に描けたのは道だけで、光は今回ようやく加わりました。',
      '道は見出し札ごとに違い、スクロールしたところまで進みます。いちばん上で版を替えられます。「光」は明かりを消して光を、「紙」は明るいまま紙を見る版です。',
    ],
  },
} as const satisfies DraftText
