import type { Locale } from './routing'
import type messages from '../../messages/zh-TW.json'

/** 讓 next-intl 的文案 key 與語系都有型別檢查 */
declare module 'next-intl' {
  interface AppConfig {
    Locale: Locale
    Messages: typeof messages
  }
}
