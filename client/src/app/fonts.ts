import { Azeret_Mono, Barlow_Condensed, Inter, JetBrains_Mono, Rubik, Share_Tech_Mono } from 'next/font/google'

/** 指標字：展區編號、英文標題 */
const signage = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-barlow',
  preload: false,
})

/** 英文內文；中文與日文內文使用系統字型，不下載整套漢字 */
const body = Inter({ subsets: ['latin'], variable: '--font-inter', preload: false })

/** 數據與程式碼；特效畫布也使用這一套。預設的論文稿全部用它，所以只有它預先下載 */
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' })

/** 兩種諜報螢幕外觀的字；沒選到就不會下載 */
const intercept = Azeret_Mono({ subsets: ['latin'], variable: '--font-azeret', preload: false })
const satellite = Share_Tech_Mono({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-share-tech',
  preload: false,
})

/** 團隊看板頁首的標題牌；看板其他的字用上面的 JetBrains Mono */
const plate = Rubik({
  subsets: ['latin'],
  weight: '900',
  style: 'italic',
  variable: '--font-rubik',
  preload: false,
})

export const fontVariables = [signage, body, mono, intercept, satellite, plate]
  .map((font) => font.variable)
  .join(' ')
