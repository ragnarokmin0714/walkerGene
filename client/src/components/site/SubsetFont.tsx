import { Fragment } from 'react'
import subsets from '@/content/font-subsets.json'
import type { Locale } from '@/i18n/routing'
import { asset } from '@/lib/base-path'

interface SubsetFontProps {
  /** font-subsets.json 裡的名稱 */
  name: keyof typeof subsets
  /** 要載入哪幾種語言；沒有子集的語言（英文）會略過 */
  locales: readonly Locale[]
  /** 首屏就會用到，提早下載 */
  preload?: boolean
}

/**
 * 漢字的字型子集，只載入這一頁的語言需要的那一份。
 * CSS 裡的字型名稱是「名稱 語言」，例如 "Headline ja"。
 * next/font 沒辦法依語言決定要不要預先載入，所以自己寫 @font-face。
 */
export function SubsetFont({ name, locales, preload = false }: SubsetFontProps) {
  const { family, weight, files } = subsets[name]
  const available: Readonly<Partial<Record<Locale, { file: string }>>> = files

  return locales.map((locale) => {
    const font = available[locale]

    if (!font) return null

    const url = asset(`/fonts/${font.file}`)
    const face = `@font-face{font-family:"${family} ${locale}";src:url("${url}") format("woff2");font-weight:${weight};font-display:swap}`

    return (
      <Fragment key={locale}>
        {preload && <link as="font" crossOrigin="anonymous" href={url} rel="preload" type="font/woff2" />}
        <style dangerouslySetInnerHTML={{ __html: face }} />
      </Fragment>
    )
  })
}
