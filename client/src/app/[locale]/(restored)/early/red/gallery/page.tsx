import { getLocale } from 'next-intl/server'
import { SmashGallery } from '@/components/drafts/SmashGallery'
import { GALLERY_PHOTOS } from '@/content/draft-pages'
import { draftMetadata } from '@/lib/draft-metadata'
import { draftPhoto } from '@/lib/draft-photo'
import './wall.css'

export const generateMetadata = () => draftMetadata('red', 'gallery')

export default async function RedGalleryPage() {
  const locale = await getLocale()
  const photos = GALLERY_PHOTOS.red.map((id) => draftPhoto(id, locale, 960))

  return <SmashGallery photos={photos} thumbs={GALLERY_PHOTOS.red.map((id) => draftPhoto(id, locale, 360))} />
}
