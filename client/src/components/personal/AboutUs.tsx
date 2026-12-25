import { ABOUT, OFFICE } from '@/content/personal-site'
import { Drawing } from '../media/Drawing'
import { SocialHex } from './icons'
import { Reveal } from './Reveal'

const Office = ({ className }: { className: string }) => (
  <p className={className} data-fx="fade-down">
    {OFFICE.map((line) => <span key={line} className="block">{line}</span>)}
  </p>
)

/**
 * 關於我們。寬螢幕：標題和文字在右半，地址在左邊的六角形裡；
 * 平板：地址接在文字下面，右下角多一張剪影；手機全部置中。
 */
export function AboutUs() {
  return (
    <Reveal className="wg-about">
      <h2 className="wg-title wg-about-title" data-fx="fade-right">About Us</h2>
      <Office className="wg-office wg-office-side" />
      <div className="wg-about-text" data-fx="fade-down">
        {ABOUT.map((paragraph) => <p key={paragraph.slice(0, 12)}>{paragraph}</p>)}
        <Office className="wg-office wg-office-below" />
        <p aria-hidden="true" className="wg-social">
          <SocialHex name="f" />
          <SocialHex name="bird" />
          <SocialHex name="ig" />
        </p>
        <p className="wg-copyright">Copyright © 2018 Walker Gene Inc. All rights reserved.</p>
      </div>
      <Drawing alt="" className="wg-horizon" name="personal/horizon" size={[580, 390]} />
    </Reveal>
  )
}
