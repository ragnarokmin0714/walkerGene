import { HexMark } from '@/components/site/HexMark'
import { LANGUAGES, routing } from '@/i18n/routing'
import { asset } from '@/lib/base-path'
import en from '../../../messages/en.json'
import ja from '../../../messages/ja.json'
import zh from '../../../messages/zh-TW.json'

const TARGETS = Object.fromEntries(routing.locales.map((locale) => [locale.slice(0, 2), locale]))

/**
 * 靜態網站沒有伺服器可以看 Accept-Language，所以在瀏覽器裡找出第一個有提供的語言再轉址。
 * 停用 JavaScript 時，下面的連結仍然可以用。
 */
const REDIRECT = `(function(){var t=${JSON.stringify(TARGETS)},l=navigator.languages||[navigator.language||''],i=0,m;for(;i<l.length&&!m;i++)m=t[l[i].slice(0,2).toLowerCase()];location.replace('${asset('/')}'+(m||'${routing.defaultLocale}')+'/')})()`

export default function EntryPage() {
  return (
    <main className="wall grid min-h-dvh place-content-center justify-items-center gap-8 text-center">
      <script dangerouslySetInnerHTML={{ __html: REDIRECT }} />
      <HexMark className="h-28" />
      <h1 className="text-4xl">
        {zh.site.name}
        <span className="mt-2 block text-2xl" lang="en">{en.site.name}</span>
        <span className="mt-2 block text-2xl" lang="ja">{ja.site.name}</span>
      </h1>
      <nav
        aria-label={[zh, en, ja].map(({ entry }) => entry.choose).join(' / ')}
        className="flex gap-8 text-lg"
      >
        {routing.locales.map((locale) => (
          <a
            key={locale}
            className="underline underline-offset-8"
            href={asset(`/${locale}/`)}
            hrefLang={locale}
            lang={locale}
          >
            {LANGUAGES[locale].name}
          </a>
        ))}
      </nav>
    </main>
  )
}
