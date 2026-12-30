import { getLocale } from 'next-intl/server'
import { InkGallery } from '@/components/drafts/InkGallery'
import { GALLERY_PHOTOS } from '@/content/draft-pages'
import { WHITE_STORY } from '@/content/draft-story'
import { draftMetadata } from '@/lib/draft-metadata'
import { draftPhoto } from '@/lib/draft-photo'
import './sheets.css'

export const generateMetadata = () => draftMetadata('white', 'gallery')

export default async function WhiteGalleryPage() {
  const locale = await getLocale()
  const photos = GALLERY_PHOTOS.white.map((id) => draftPhoto(id, locale, 960))

  return (
    <InkGallery
      photos={photos}
      stories={GALLERY_PHOTOS.white.map((id) => WHITE_STORY[id][locale])}
      thumbs={GALLERY_PHOTOS.white.map((id) => draftPhoto(id, locale, 360))}
    />
  )
}
