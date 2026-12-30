'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Link } from '@/i18n/navigation'

export interface ShopItem {
  slug: string
  name: string
  code: string
}

interface PaperShopProps {
  items: readonly ShopItem[]
  /** 每件作品的截圖，順序和 items 相同；在伺服器端先排好 */
  children: readonly React.ReactNode[]
}

/** 收據：裝一件印一行，合計永遠是 0 */
function Receipt({ items }: { items: readonly ShopItem[] }) {
  const t = useTranslations('drafts.white')

  return (
    <section aria-label={t('receipt')} className="receipt">
      <h2 lang="en">WALKER GENE</h2>
      <ul>
        {items.map(({ slug, name, code }) => (
          <li key={slug}>
            <span>{code}</span>
            <Link href={`/works/${slug}`}>{name}</Link>
            <span>{t('item')}</span>
          </li>
        ))}
      </ul>
      {!items.length && <p>{t('receiptEmpty')}</p>}
      <p aria-live="polite" className="receipt-total">
        <span>{t('total')}</span>
        <span>{t('count', { count: items.length })}</span>
        <strong>{t('item')}</strong>
      </p>
      <p>{t('receiptNote')}</p>
    </section>
  )
}

/** 商店：把作品裝進信封。只記在這一頁，離開就沒有了 */
export function PaperShop({ items, children }: PaperShopProps) {
  const t = useTranslations('drafts.white')
  const [packed, setPacked] = useState<readonly string[]>([])

  const toggle = (slug: string) => setPacked(packed.includes(slug) ? packed.filter((other) => other !== slug) : [...packed, slug])

  return (
    <div className="paper-shop">
      <ul className="envelopes">
        {items.map(({ slug, name, code }, i) => (
          <li key={slug} className="envelope" data-packed={packed.includes(slug) || undefined}>
            <div aria-hidden="true" className="envelope-body">
              <i className="envelope-flap" />
              <div className="envelope-sheet">{children[i]}</div>
              <i className="envelope-front"><b>{code}</b></i>
            </div>
            <h2>{name}</h2>
            <button aria-label={`${name}：${t(packed.includes(slug) ? 'unpack' : 'pack')}`} type="button" onClick={() => toggle(slug)}>
              {t(packed.includes(slug) ? 'unpack' : 'pack')}
            </button>
          </li>
        ))}
      </ul>
      {/* 先裝的印在上面 */}
      <Receipt items={packed.flatMap((slug) => items.filter((item) => item.slug === slug))} />
    </div>
  )
}
