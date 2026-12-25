import type { Locale, Localized } from '@/i18n/routing'

const SEPARATOR: Localized = { 'zh-TW': '、', en: ', ', ja: '、' }

/** 依語言用頓號或逗號把清單接成一行（Intl.ListFormat 會多出「和」「and」） */
export const joinList = (locale: Locale, items: readonly string[]): string =>
  items.join(SEPARATOR[locale])
