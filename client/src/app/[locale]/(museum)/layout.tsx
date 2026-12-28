import { Backdrop } from '@/components/looks/Backdrop'
import { StatusBar } from '@/components/looks/StatusBar'
import { TargetLock } from '@/components/looks/TargetLock'
import { Ticker } from '@/components/looks/Ticker'
import { Walkers } from '@/components/looks/Walkers'
import { SiteFooter } from '@/components/site/SiteFooter'
import { SiteHeader } from '@/components/site/SiteHeader'

/** 博物館本身的頁面 */
export default function MuseumLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Backdrop />
      <SiteHeader />
      <StatusBar />
      <main className="@container" id="main" tabIndex={-1}>{children}</main>
      <SiteFooter />
      <Ticker />
      <Walkers />
      <TargetLock />
    </>
  )
}
