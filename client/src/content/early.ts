import type { Localized } from '../i18n/routing'

export interface EarlyWork {
  id: string
  /** 用來排序與顯示的年月；只知道年份時只寫年 */
  date: string
  title: Localized
  medium: readonly string[]
  text: Localized<readonly string[]>
  /** 旁邊陳列的東西：舊標誌、兩張首頁提案、點陣字標題、現在的站標 */
  relic?: 'logo' | 'drafts' | 'bits' | 'mark'
  /** 通往站內頁面的連結 */
  doors?: readonly { href: '/early/walkergene' | '/early/red' | '/early/white' | '/early/chaser' | '/', text: Localized }[]
}

/** 這個網站的家譜：每一代都從上一代留下一點東西 */
export const EARLY_WORKS: readonly EarlyWork[] = [
  {
    id: 'walkergene-2018',
    date: '2018',
    title: {
      'zh-TW': '行者基因 WalkerGene',
      en: 'WalkerGene, the first site',
      ja: '初代 WalkerGene',
    },
    medium: ['HTML', 'CSS', 'jQuery'],
    text: {
      'zh-TW': [
        '在資策會前端設計工程師養成班做的個人網站，做成攝影分享站的樣子。首頁、相簿、遊記和登入四頁，版面和特效都是一行一行手刻的。',
        '六角形的標誌、六角形的選單，還有轉向兩側的照片，後來都留在這座博物館裡。',
      ],
      en: [
        'A personal site made on the front-end engineering course at Taiwan’s Institute for Information Industry (III), in the shape of a photo-sharing service. Home, gallery, travel and login: every layout and effect was written by hand.',
        'The hexagon logo, the hexagon menu and the photos turned to either side all live on in this museum.',
      ],
      ja: [
        '台湾の資訊工業策進会（III）のフロントエンド養成コースで作った個人サイト。写真共有サービスの形をしています。トップ、ギャラリー、旅行記、ログインの四ページで、レイアウトも動きも一行ずつ手で書きました。',
        '六角形のロゴ、六角形のメニュー、左右に向きを変えた写真は、いまもこの博物館に残っています。',
      ],
    },
    relic: 'logo',
    doors: [{ href: '/early/walkergene', text: { 'zh-TW': '打開還原的網站', en: 'Open the restored site', ja: '復元したサイトを開く' } }],
  },
  {
    id: 'drafts',
    date: '2018',
    title: {
      'zh-TW': '兩張沒做出來的首頁',
      en: 'Two home pages that were never built',
      ja: '作られなかった二枚のトップページ',
    },
    medium: ['Canvas', 'WebGL', 'CSS'],
    text: {
      'zh-TW': [
        '作品集的附件裡還留著兩張首頁設計，〈緋紅構成〉與〈素白行跡〉，大約是 2018 年八、九月畫的，當時只有圖。',
        '2026 年照著圖把兩張都做成真的網頁，各配上自己才有的特效，再順著各自的風格補上藝廊、商店、問與答和登入。一個敲得碎、寫得上去；一個先關燈，再讓一道光從籤頁折下來，一路照亮照片和腳印。',
      ],
      en: [
        'Two more home page designs sat in the appendix of a portfolio: Crimson Construction and White Traces. They were drawn around August or September 2018, and stayed pictures.',
        'In 2026 both were built from those pictures with effects of their own, then given a gallery, a shop, a Q&A and a login page in the same style. One can be smashed and written on. The other turns its lights off, then sends a beam folding down from the tab to light the photos and footprints along the way.',
      ],
      ja: [
        '作品集の付録に、「緋の構成」と「白の足跡」、二枚のトップページのデザインが残っていました。描いたのは 2018 年の 8〜9 月ごろで、当時は絵だけでした。',
        '2026 年、その絵のとおりに二枚ともウェブページにして、それぞれにしかない動きをつけ、同じ作風でギャラリー、ショップ、Q&A、ログインを足しました。片方は割れて、書ける。もう片方は明かりを消してから、見出し札の光が折れながら下り、写真と足あとを照らしていきます。',
      ],
    },
    relic: 'drafts',
    doors: [
      { href: '/early/red', text: { 'zh-TW': '瀏覽〈緋紅構成〉', en: 'View Crimson Construction', ja: '「緋の構成」を見る' } },
      { href: '/early/white', text: { 'zh-TW': '瀏覽〈素白行跡〉', en: 'View White Traces', ja: '「白の足跡」を見る' } },
    ],
  },
  {
    id: 'chaser',
    date: '2018-12',
    title: {
      'zh-TW': 'Chaser 特務裝備店',
      en: 'Chaser, purveyor of spy equipment',
      ja: 'Chaser スパイ用品店',
    },
    medium: ['PHP', 'MySQL', 'jQuery'],
    text: {
      'zh-TW': [
        '同一個養成班的團隊專題，七個人一組。設定是一個被英國情報單位趕出來的研發小組，流落到東亞，靠賣特務裝備過日子。',
        '商城、購物車、會員、裝備客製、藝廊、聊天機器人都有，光是 PHP 檔就有 77 個。這裡還原的是「關於我們」：掌紋掃描的開場、0 和 1 的訊號牆、特務檔案，都照當年的樣子。',
      ],
      en: [
        'The team project from the same course, seven people. The story: a research unit thrown out of British intelligence drifts to East Asia and sells spy equipment to get by.',
        'It had a shop, a cart, members, custom gear, a gallery and a chatbot, 77 PHP files in all. The page restored here is “About us”: the palm scan at the door, the wall of ones and zeros and the agents’ files, as they were.',
      ],
      ja: [
        '同じ養成コースのチーム制作で、七人組でした。英国の情報機関を追い出された開発班が東アジアへ流れ着き、スパイ用品を売って暮らしている、という設定です。',
        'ショップ、カート、会員、カスタム装備、ギャラリー、チャットボットまであり、PHP ファイルだけで 77 個。ここで復元したのは「私たちについて」のページです。手のひら認証の幕開け、0 と 1 の信号の壁、スパイの調書を当時のまま再現しました。',
      ],
    },
    relic: 'bits',
    doors: [{ href: '/early/chaser', text: { 'zh-TW': '掃描掌紋，進去看', en: 'Scan your palm and go in', ja: '手のひらをかざして中へ' } }],
  },
  {
    id: 'walkergene-2026',
    date: '2026-04',
    title: { 'zh-TW': 'WalkerGene 重製版', en: 'WalkerGene, remade', ja: 'WalkerGene リメイク版' },
    medium: ['Next.js', 'TypeScript', 'Tailwind CSS'],
    text: {
      'zh-TW': [
        '同一個網站用現在的工具重做一次：元件、型別檢查、自動測試，亮色和暗色兩種外觀。',
        '這座博物館的程式碼規範和基礎元件就是從這一版搬過來的。',
      ],
      en: [
        'The same site redone with current tools: components, type checking, automated tests, a light and a dark look.',
        'The coding rules and basic components of this museum were carried over from it.',
      ],
      ja: [
        '同じサイトを今の道具で作り直しました。コンポーネント、型検査、自動テスト、明暗二つの外観。',
        'この博物館のコーディング規約と基本の部品は、この版から引き継いだものです。',
      ],
    },
  },
  {
    id: 'museum',
    date: '2026-12',
    title: { 'zh-TW': '行者基因博物館', en: 'WalkerGene Museum', ja: 'WalkerGene 博物館' },
    medium: ['Next.js', 'Canvas', 'WebGL'],
    text: {
      'zh-TW': ['你現在站的地方。前面幾代的東西，加上這一年做的作品，第一次放在同一個屋簷下。'],
      en: ['Where you are standing. The ones before it and this year’s work, under one roof for the first time.'],
      ja: ['いま立っている場所です。これまでの代とこの一年の作品が、初めて一つ屋根の下に集まりました。'],
    },
    relic: 'mark',
    doors: [{ href: '/', text: { 'zh-TW': '回到入口', en: 'Back to the entrance', ja: '入口へ戻る' } }],
  },
]
