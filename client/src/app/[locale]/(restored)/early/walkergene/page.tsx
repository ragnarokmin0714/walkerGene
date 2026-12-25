import { Drawing } from '@/components/media/Drawing'
import { AboutUs } from '@/components/personal/AboutUs'
import { PhotoCard } from '@/components/personal/PhotoCard'
import { Reveal } from '@/components/personal/Reveal'
import { Slides } from '@/components/personal/Slides'
import { DAILY_LIFE } from '@/content/personal-site'
import { Link } from '@/i18n/navigation'
import { personalMetadata } from '@/lib/personal-metadata'

export const generateMetadata = () => personalMetadata('')

/** 首頁：輪播、九宮格、關於我們 */
export default function PersonalHomePage() {
  return (
    <div className="wg-sheet">
      <Reveal className="wg-heading wg-heading-new">
        <Drawing alt="" name="personal/founder" size={[80, 90]} eager />
        <h1 className="wg-title" data-fx="fade-right">New work</h1>
        <p className="wg-note" data-fx="fade-up">Share your best photos in WalkerGene</p>
      </Reveal>
      <Reveal>
        <div data-fx="fade-down"><Slides /></div>
      </Reveal>
      <Reveal className="wg-heading wg-heading-daily">
        <h2 className="wg-title" data-fx="fade-left">Daily Life</h2>
        <p className="wg-note" data-fx="fade-up">The top photos chosen by you</p>
        <Drawing alt="" name="personal/shooter" size={[120, 120]} eager />
      </Reveal>
      <Reveal className="wg-daily">
        {DAILY_LIFE.map((id) => (
          <PhotoCard key={id} fx="flip-left" id={id} sizes="(min-width: 1200px) 380px, (min-width: 768px) 32vw, 95vw" />
        ))}
      </Reveal>
      <Reveal className="wg-more-row">
        <div data-fx="fade-down-right">
          <Link className="wg-more" href="/early/walkergene/gallery">more</Link>
        </div>
      </Reveal>
      <Drawing alt="" className="wg-tripod" name="personal/tripod" size={[446, 256]} />
      <AboutUs />
    </div>
  )
}
