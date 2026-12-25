import { defineRouting } from 'next-intl/routing'

/** 語系設定：靜態輸出沒有伺服器可以判斷語言，所以網址一律帶語系前綴，也不需要存 cookie */
export const routing = defineRouting({
  locales: ['zh-TW', 'en', 'ja'],
  defaultLocale: 'zh-TW',
  localePrefix: 'always',
  localeCookie: false,
})

export type Locale = (typeof routing.locales)[number]

/** 每種語言都要有的內容，少寫一種時 TypeScript 會直接報錯 */
export type Localized<T = string> = Readonly<Record<Locale, T>>

/** 語言自己的名稱。頁首放不下時顯示 short、唸 label；用聲音操作的人會照看到的字說，所以 label 要包含 short */
export const LANGUAGES: Localized<{ name: string, short: string, label: string }> = {
  'zh-TW': { name: '中文', short: '中', label: '中文' },
  en: { name: 'English', short: 'EN', label: 'EN, English' },
  ja: { name: '日本語', short: '日', label: '日本語' },
}
