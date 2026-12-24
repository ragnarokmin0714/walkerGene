import { Barlow_Condensed, Inter, JetBrains_Mono } from 'next/font/google'
import localFont from 'next/font/local'

/** 指標字：展區編號、英文標題 */
const signage = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-barlow',
})

/** 英文內文；中文內文使用系統字型，不下載整套中文字 */
const body = Inter({ subsets: ['latin'], variable: '--font-inter' })

/** 數據與程式碼；特效畫布也使用這一套 */
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', preload: false })

/** 中文標題：只含標題用到的字，由 scripts/headline-font.mjs 產生 */
const headline = localFont({
  src: '../fonts/headline-tc.woff2',
  weight: '900',
  variable: '--font-headline-tc',
  preload: true,
})

export const fontVariables = [signage, body, mono, headline].map((font) => font.variable).join(' ')
