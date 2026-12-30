import { PaperShop } from '@/components/drafts/PaperShop'
import { Picture } from '@/components/media/Picture'
import { accession, WORKS } from '@/content/works'
import { draftMetadata } from '@/lib/draft-metadata'
import './envelopes.css'

export const generateMetadata = () => draftMetadata('white', 'shopping')

export default function WhiteShoppingPage() {
  return (
    <section aria-labelledby="shopping" className="white-page">
      <h1 className="white-title" id="shopping" lang="en">Shopping</h1>
      <PaperShop items={WORKS.map((work) => ({ slug: work.slug, name: work.name, code: accession(work) }))}>
        {WORKS.map(({ slug, images: [image] }) => <Picture key={slug} alt="" id={image.id} sizes="(min-width: 48rem) 16rem, 45vw" />)}
      </PaperShop>
    </section>
  )
}
