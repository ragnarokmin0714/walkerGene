import type { Localized } from '../i18n/routing'

export interface EarlyWork {
  id: string
  /** 用來排序與顯示的年月 */
  date: string
  title: Localized
  medium: readonly string[]
  text: Localized<readonly string[]>
  /** 旁邊陳列的東西：點陣字標題、舊標誌、現在的站標 */
  relic?: 'bits' | 'logo' | 'mark'
  /** 站內頁面 */
  href?: '/early/chaser' | '/works' | '/'
  link?: Localized
}

/** 這個網站的家譜：每一代都從上一代留下一點東西 */
export const EARLY_WORKS: readonly EarlyWork[] = [
  {
    id: 'chaser',
    date: '2018-12',
    title: { 'zh-TW': 'Chaser 特務裝備店', en: 'Chaser, purveyor of spy equipment' },
    medium: ['PHP', 'MySQL', 'jQuery'],
    text: {
      'zh-TW': [
        '七個人的團隊專題。設定是一個被英國情報單位趕出來的研發小組，流落到東亞，靠賣特務裝備過日子。',
        '商城、購物車、會員、裝備客製、折價券、藝廊、聊天機器人都有，光是 PHP 檔就有 77 個。',
      ],
      en: [
        'A team project by seven people. The story: a research unit thrown out of British intelligence drifts to East Asia and sells spy equipment to get by.',
        'It had a shop, a cart, members, custom gear, coupons, a gallery and a chatbot, front and back. The PHP files alone number 77.',
      ],
    },
    relic: 'bits',
    href: '/early/chaser',
    link: { 'zh-TW': '打開當年的檔案', en: 'Open the old file' },
  },
  {
    id: 'walkergene-2018',
    date: '2021-03',
    title: { 'zh-TW': '行者基因 WalkerGene', en: 'WalkerGene, the first site' },
    medium: ['HTML', 'CSS', 'jQuery'],
    text: {
      'zh-TW': [
        '第一個個人網站，做成攝影分享站的樣子，頁尾寫著 2018，到 2021 年才放進 Git。',
        '六角形的標誌、六角形的選單，還有一排排轉向兩側的照片展架，都是從這裡來的。作品廳的展架就是照著它重做。',
      ],
      en: [
        'The first personal site, made to look like a photo-sharing service. Its footer says 2018; it went into Git in 2021.',
        'The hexagon logo, the hexagon menu and the shelves of photos turned to either side all come from here. The shelves in the works hall are rebuilt from it.',
      ],
    },
    relic: 'logo',
    href: '/works',
    link: { 'zh-TW': '看重做的展架', en: 'See the rebuilt shelves' },
  },
  {
    id: 'walkergene-2026',
    date: '2026-04',
    title: { 'zh-TW': 'WalkerGene 重製版', en: 'WalkerGene, remade' },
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
    },
  },
  {
    id: 'museum',
    date: '2026-12',
    title: { 'zh-TW': '行者基因博物館', en: 'WalkerGene Museum' },
    medium: ['Next.js', 'Canvas', 'WebGL'],
    text: {
      'zh-TW': ['你現在站的地方。前面三代的東西，加上這一年做的作品，第一次放在同一個屋簷下。'],
      en: ['Where you are standing. The three before it and this year’s work, under one roof for the first time.'],
    },
    relic: 'mark',
    href: '/',
    link: { 'zh-TW': '回到入口', en: 'Back to the entrance' },
  },
]

export interface Agent {
  /** 代號；真實姓名與學號一律不放 */
  code: string
  duty: Localized
}

/** Chaser 團隊的分工，成員以代號表示 */
export const CHASER_AGENTS: readonly Agent[] = [
  { code: 'A', duty: { 'zh-TW': '裝備客製', en: 'Custom gear' } },
  { code: 'B', duty: { 'zh-TW': '特務藝廊、後端整合', en: 'Gallery, back-end integration' } },
  { code: 'C', duty: { 'zh-TW': '關於我們', en: 'About page' } },
  { code: 'D', duty: { 'zh-TW': '裝備商城、前台頁面', en: 'Shop, front-end pages' } },
  { code: 'E', duty: { 'zh-TW': '首頁、前台整合', en: 'Home page, front-end integration' } },
  { code: 'F', duty: { 'zh-TW': '購物車', en: 'Shopping cart' } },
  { code: 'G', duty: { 'zh-TW': '會員中心', en: 'Member centre' } },
]
