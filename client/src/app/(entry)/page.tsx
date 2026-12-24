import { HexMark } from '@/components/site/HexMark'
import { asset } from '@/lib/base-path'
import en from '../../../messages/en.json'
import zh from '../../../messages/zh-TW.json'

/**
 * 靜態網站沒有伺服器可以看 Accept-Language，所以在瀏覽器裡判斷語言後轉址。
 * 停用 JavaScript 時，下面的兩個連結仍然可以用。
 */
const REDIRECT = `(function(){var l=(navigator.languages||[navigator.language||'']).map(function(x){return x.toLowerCase()});var i=l.findIndex(function(x){return x.indexOf('zh')===0||x.indexOf('en')===0});location.replace('${asset('/')}'+(i>=0&&l[i].indexOf('en')===0?'en':'zh-TW')+'/')})()`

export default function EntryPage() {
  return (
    <main className="wall grid min-h-dvh place-content-center justify-items-center gap-8 text-center">
      <script dangerouslySetInnerHTML={{ __html: REDIRECT }} />
      <HexMark className="h-28" />
      <h1 className="text-4xl">
        {zh.site.name}
        <span className="mt-2 block text-2xl" lang="en">{en.site.name}</span>
      </h1>
      <nav aria-label={`${zh.entry.choose} / ${en.entry.choose}`} className="flex gap-8 text-lg">
        <a className="underline underline-offset-8" href={asset('/zh-TW/')}>中文</a>
        <a className="underline underline-offset-8" href={asset('/en/')} lang="en">English</a>
      </nav>
    </main>
  )
}
