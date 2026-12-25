import { LanguageLinks } from './LanguageLinks'
import { LookMenu } from './LookMenu'
import { MotionToggle } from './MotionToggle'

/** 語言、動態效果與外觀；手機放不下，語言改放在選單裡 */
export function SiteControls() {
  return (
    <div className="flex items-center gap-1">
      <LanguageLinks className="max-sm:hidden" itemClassName="px-2 py-2 text-sm" />
      <MotionToggle />
      <LookMenu />
    </div>
  )
}
