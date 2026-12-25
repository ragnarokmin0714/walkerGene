import * as rootParams from 'next/root-params'
import { hasLocale } from 'next-intl'
import { getRequestConfig } from 'next-intl/server'
import { routing } from './routing'

/** 每次渲染時依網址的語系載入文案；語系不合法時退回預設語系 */
export default getRequestConfig(async () => {
  const requested = await rootParams.locale()
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale
  const [messages, exhibits] = await Promise.all([
    import(`../../messages/${locale}.json`),
    import(`../../messages/exhibits/${locale}.json`),
  ])

  return { locale, messages: { ...messages.default, exhibits: exhibits.default }, timeZone: 'Asia/Taipei' }
})
