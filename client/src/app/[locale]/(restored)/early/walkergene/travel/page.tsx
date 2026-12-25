import { Picture } from '@/components/media/Picture'
import { Choices, Pages } from '@/components/personal/Choices'
import { Reveal } from '@/components/personal/Reveal'
import { COVER, STORIES, TOPICS } from '@/content/personal-site'
import { PHOTOS, type PhotoId } from '@/content/photos'
import { findPhoto } from '@/lib/media'
import { personalMetadata } from '@/lib/personal-metadata'

const timing = (wait: number) =>
  ({ '--fx-time': '1.5s', '--fx-wait': `${wait}s` }) as React.CSSProperties

export const generateMetadata = () => personalMetadata('travel/', 'Travel')

/** 原站寫的是誰在幾小時前發表；這裡改成照片的作者與授權 */
function Byline({ photo, className }: { photo: PhotoId, className?: string }) {
  const { author, license, page } = findPhoto(photo)

  return <p className={className}>Photo by <a href={page} rel="noreferrer">{author}</a> • {license}</p>
}

/** 最上面的大圖；手機版沒有這一塊 */
function Cover() {
  return (
    <Reveal className="wg-cover">
      <Picture alt={PHOTOS[COVER.photo].alt.en} id={`photos/${COVER.photo}`} sizes="100vw" eager />
      <div data-fx="fade-up" style={timing(0.5)}>
        <h1 className="wg-title">{COVER.title}</h1>
        <Byline className="wg-byline" photo={COVER.photo} />
        <p className="wg-byline">{COVER.text}</p>
      </div>
    </Reveal>
  )
}

/** 遊記：左邊照片、右邊文字，滑過時整張卡片浮起來 */
export default function TravelPage() {
  return (
    <>
      <Cover />
      <h1 className="sr-only md:hidden">Travel</h1>
      <Reveal>
        <div data-fx="fade-down" style={timing(0.5)}><Choices className="wg-topics" items={TOPICS} label="Topics" /></div>
        {STORIES.map(({ photo, title, text }, i) => (
          <div key={photo} data-fx="fade-down" style={timing(0.6 + i * 0.1)}>
            <article className="wg-story">
              <div className="wg-story-photo">
                <Picture
                  alt={PHOTOS[photo].alt.en}
                  className="h-auto w-full"
                  id={`photos/${photo}`}
                  sizes="(min-width: 946px) 400px, 90vw"
                />
              </div>
              <div className="wg-story-text">
                <h2>{title}</h2>
                <Byline photo={photo} />
                <p>{text}</p>
                <p aria-hidden="true" className="wg-story-more"><span>more</span></p>
              </div>
            </article>
          </div>
        ))}
        <div data-fx="fade-down" style={timing(1)}><Pages /></div>
      </Reveal>
    </>
  )
}
