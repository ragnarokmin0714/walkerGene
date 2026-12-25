import type { Localized } from '../i18n/routing'

export interface Agent {
  /** 代號；真實姓名與學號一律不放 */
  code: string
  duty: Localized
}

/** 團隊的分工，順序照原版；成員以代號表示 */
export const AGENTS: readonly Agent[] = [
  { code: 'A', duty: { 'zh-TW': '裝備客製', en: 'Custom gear', ja: '装備カスタム' } },
  { code: 'B', duty: { 'zh-TW': '特務藝廊、後端整合', en: 'Gallery, back end', ja: 'ギャラリー、バックエンド統合' } },
  { code: 'C', duty: { 'zh-TW': '關於我們', en: 'About page', ja: '私たちについて' } },
  { code: 'D', duty: { 'zh-TW': '裝備商城、前台頁面', en: 'Shop, front end', ja: 'ショップ、フロントエンド' } },
  { code: 'E', duty: { 'zh-TW': '首頁、前台整合', en: 'Home page, front end', ja: 'トップページ、フロントエンド統合' } },
  { code: 'F', duty: { 'zh-TW': '購物車', en: 'Shopping cart', ja: 'カート' } },
  { code: 'G', duty: { 'zh-TW': '會員中心', en: 'Member centre', ja: '会員センター' } },
]

/** 當年的三項服務；網址都已經不在了 */
export const SERVICES = ['customize', 'market', 'gallery'] as const

const BLANK = '0'.repeat(24)
/** 用 0 和 1 拼成的 CHA */
const CHA = [
  '001110001100011000011100',
  '110011001100011000110110',
  '110000001111111001111111',
  '110000001111111001100011',
  '110011001100011001100011',
  '011100001100011001100011',
]
/** 用 0 和 1 拼成的 SER */
const SER = [
  '001110001111111001111110',
  '110011001100000001100011',
  '011000001111100001100011',
  '001100001111100001111100',
  '110011001100000001100111',
  '001110001111111001100111',
]

/** 綠球下方往上跑的訊號，照原版的順序 */
export const SIGNAL: readonly string[] = [
  CHA, BLANK, SER, BLANK, CHA, BLANK, SER, BLANK, BLANK, SER, BLANK, BLANK, SER, BLANK,
].flat()
