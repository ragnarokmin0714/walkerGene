import { getLocale, getTranslations } from 'next-intl/server'
import { Picture } from '@/components/media/Picture'
import { PHOTOS, type PhotoId } from '@/content/photos'
import type { Restoration } from '@/content/restorations'
import { findPhoto } from '@/lib/media'

function NoteList({ title, items }: { title: string, items: readonly string[] }) {
  return (
    <section className="grid gap-2">
      <h3 className="text-base text-early">{title}</h3>
      <ul className="grid gap-2 text-base leading-relaxed">
        {items.map((item) => <li key={item} className="border-l-2 border-line pl-3">{item}</li>)}
      </ul>
    </section>
  )
}

/** 每張照片的作者、授權與出處 */
async function PhotoCredits({ photos }: { photos: readonly PhotoId[] }) {
  const t = await getTranslations('restored')
  const locale = await getLocale()

  return (
    <section className="grid gap-3">
      <h3 className="text-base text-early">{t('photos')}</h3>
      <p className="text-base leading-relaxed">{t('photosLead')}</p>
      <ul className="grid gap-2">
        {photos.map((id) => {
          const { author, license, page } = findPhoto(id)

          return (
            <li key={id} className="flex items-center gap-3">
              <span className="h-12 w-16 shrink-0 overflow-hidden bg-muted">
                <Picture alt="" className="size-full object-cover" id={`photos/${id}`} sizes="4rem" />
              </span>
              <span className="grid text-muted-foreground">
                <a className="text-foreground underline decoration-line underline-offset-4 hover:decoration-current" href={page} rel="noreferrer">
                  {PHOTOS[id].alt[locale]}
                </a>
                <span lang="en">{author}, {license}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** 還原說明：哪些照原樣、哪些換掉了，以及照片的出處 */
export async function RestorationNotes({ work, photos }: { work: Restoration, photos?: readonly PhotoId[] }) {
  const t = await getTranslations('restored')
  const locale = await getLocale()

  return (
    <div className="grid gap-7">
      <p className="text-base leading-relaxed text-muted-foreground">{work.description[locale]}</p>
      <NoteList items={work.kept[locale]} title={t('kept')} />
      <NoteList items={work.changed[locale]} title={t('changed')} />
      {photos && <PhotoCredits photos={photos} />}
    </div>
  )
}
