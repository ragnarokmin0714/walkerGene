import { getLocale, getTranslations } from 'next-intl/server'
import { CutLetters } from '@/components/drafts/CutLetters'
import { Shutter } from '@/components/drafts/Shutter'
import { Picture } from '@/components/media/Picture'
import { accession, WORKS } from '@/content/works'
import { Link } from '@/i18n/navigation'
import { draftMetadata } from '@/lib/draft-metadata'
import './shutter.css'

export const generateMetadata = () => draftMetadata('red', 'shopping')

export default async function RedShoppingPage() {
  const t = await getTranslations('drafts.red')
  const locale = await getLocale()

  return (
    <section aria-label="Shopping" className="red-page red-shop">
      <div className="red-shard red-shop-title" data-lock="SHOPPING"><CutLetters as="h1">SHOPPING</CutLetters></div>
      <Shutter>
        <ul aria-label={t('shelf')} className="shop-shelf">
          {WORKS.map((work) => (
            <li key={work.slug} data-lock={accession(work)}>
              <Link href={`/works/${work.slug}`}>
                <span className="red-shard"><span><Picture alt="" id={work.images[0].id} sizes="(min-width: 48rem) 20rem, 45vw" /></span></span>
                <strong>{work.name}</strong>
                <small>{work.summary[locale]}</small>
              </Link>
              <em>{t('notForSale')}</em>
            </li>
          ))}
        </ul>
      </Shutter>
      <p className="shop-note">{t('shopNote')}</p>
    </section>
  )
}
