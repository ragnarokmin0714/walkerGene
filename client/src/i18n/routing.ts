import { defineRouting } from 'next-intl/routing'

/** 語系設定：靜態輸出沒有伺服器可以判斷語言，所以網址一律帶語系前綴 */
export const routing = defineRouting({
  locales: ['zh-TW', 'en'],
  defaultLocale: 'zh-TW',
  localePrefix: 'always',
})

export type Locale = (typeof routing.locales)[number]

/** 中英並列的內容，少寫一種語言時 TypeScript 會直接報錯 */
export type Localized<T = string> = Record<Locale, T>
