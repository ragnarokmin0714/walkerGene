import { Picture } from '@/components/media/Picture'
import { Choices, Pages } from '@/components/personal/Choices'
import { PhotoCard } from '@/components/personal/PhotoCard'
import { Reveal } from '@/components/personal/Reveal'
import { CATEGORIES, GALLERY_ROWS, TABS } from '@/content/personal-site'
import { PHOTOS } from '@/content/photos'
import { personalMetadata } from '@/lib/personal-metadata'
import { cn } from '@/lib/utils'

/** 每一列比上一列晚一點翻出來 */
const rowTiming = (row: number) =>
  ({ '--fx-time': '1.5s', '--fx-wait': `${0.6 + row * 0.1}s` }) as React.CSSProperties

export const generateMetadata = () => personalMetadata('gallery/', 'Gallery')

/** 四個分類 */
function Categories() {
  return (
    <Reveal className="wg-wrap wg-row wg-tiles">
      {CATEGORIES.map(({ name, photo }) => (
        <div key={name} className="wg-tile" data-fx="zoom-in-down">
          <Picture alt={PHOTOS[photo].alt.en} id={`photos/${photo}`} sizes="(min-width: 1200px) 280px, 23vw" eager />
          <p>{name}</p>
        </div>
      ))}
      <div className="wg-tile" data-fx="zoom-in-down">
        <Picture alt="A contact sheet of small photos" id="photos/all" sizes="(min-width: 1200px) 280px, 23vw" eager />
        <p>ALL</p>
      </div>
    </Reveal>
  )
}

/** 相簿：分類、兩個頁籤、四列照片 */
export default function GalleryPage() {
  return (
    <div className="wg-gallery">
      <Reveal className="wg-wrap wg-gallery-head">
        <div data-fx="fade-right">
          <h1 className="wg-title">Phototype</h1>
          <p>The top photo, chosen by you.</p>
        </div>
      </Reveal>
      <Categories />
      <div className="wg-wrap"><Choices className="wg-tabs" initial={TABS[0]} items={TABS} label="Sort" /></div>
      <Reveal>
        {GALLERY_ROWS.map((row, i) => (
          <div key={row[0]} className="wg-wrap wg-row wg-photo-row">
            {row.map((id) => {
              const isWide = PHOTOS[id].shape === 'wide'

              return (
                <PhotoCard
                  key={id}
                  className={cn(isWide && 'wg-wide')}
                  fx="flip-left"
                  id={id}
                  sizes={isWide ? '(min-width: 1200px) 560px, (min-width: 768px) 46vw, 90vw' : '(min-width: 1200px) 260px, (min-width: 768px) 22vw, 42vw'}
                  style={rowTiming(i)}
                />
              )
            })}
          </div>
        ))}
        <div data-fx="fade-up" style={rowTiming(4)}><Pages /></div>
      </Reveal>
    </div>
  )
}
