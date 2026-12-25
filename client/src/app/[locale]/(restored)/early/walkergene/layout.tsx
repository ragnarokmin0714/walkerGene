import { Sansita, Source_Sans_3 } from 'next/font/google'
import { OldNav } from '@/components/personal/OldNav'
import { RestorationBar } from '@/components/restored/RestorationBar'
import { RestorationFooter } from '@/components/restored/RestorationFooter'
import { SITE_PHOTOS } from '@/content/personal-site'
import { PERSONAL_SITE } from '@/content/restorations'
import { cn } from '@/lib/utils'
import './base.css'
import './phone-menu.css'
import './reveal.css'
import './home.css'
import './inner.css'

/** 取代原版標題用的 Castle */
const castle = Sansita({ subsets: ['latin'], weight: '900', variable: '--font-castle' })
/** 取代原版內文用的 Adobe 繁黑體的英文 */
const hei = Source_Sans_3({ subsets: ['latin'], weight: '500', variable: '--font-hei' })

/** 四個頁面共用的外殼：博物館的細列、當年的選單 */
export default function PersonalSiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <RestorationBar photos={SITE_PHOTOS} work={PERSONAL_SITE} />
      <div className={cn('wg2018', castle.variable, hei.variable)} data-slot="restored" lang="en">
        <OldNav />
        <main id="main" tabIndex={-1}>{children}</main>
      </div>
      <RestorationFooter />
    </>
  )
}
