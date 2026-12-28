import { Michroma, Playfair_Display } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getMessages, getTranslations } from 'next-intl/server'
import { AgentCards, AgentDesk } from '@/components/chaser/AgentDesk'
import { ChaserNav } from '@/components/chaser/ChaserNav'
import { Handler } from '@/components/chaser/Handler'
import { IntroProvider } from '@/components/chaser/intro'
import { IntroSwitch } from '@/components/chaser/IntroSwitch'
import { PalmIntro } from '@/components/chaser/PalmIntro'
import { SignalSphere, SignalStream } from '@/components/chaser/Signals'
import { Panel, Rules } from '@/components/chaser/Tech'
import { Drawing } from '@/components/media/Drawing'
import { RestorationBar } from '@/components/restored/RestorationBar'
import { RestorationFooter } from '@/components/restored/RestorationFooter'
import { SubsetFont } from '@/components/site/SubsetFont'
import { SERVICES } from '@/content/chaser'
import { CHASER } from '@/content/restorations'
import { pageMetadata } from '@/lib/page-metadata'
import { cn } from '@/lib/utils'
import type { Metadata } from 'next'
import './chaser.css'
import './handler.css'
import './scan.css'

/** 取代原版的 BankGothic */
const tech = Michroma({ subsets: ['latin'], weight: '400', variable: '--font-michroma' })
/** 和原版相同的英文襯線字；漢字用思源宋體的子集 */
const serif = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' })

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()

  return pageMetadata({
    path: '/early/chaser/',
    title: CHASER.title[locale],
    description: CHASER.description[locale],
  })
}

/** 左邊一欄：標題、沿革、服務 */
async function AboutColumn() {
  const t = await getTranslations('chaser')

  return (
    <>
      <Panel className="py-2.5">
        <div className="chaser-panel relative mx-auto grid w-4/5 place-items-center text-center">
          <Rules sides={['top', 'bottom']} />
          <h1 className="chaser-tech chaser-tech-bold p-2.5 text-white/90" data-size="1" lang="en">
            ABOUT CHASER
          </h1>
        </div>
      </Panel>
      <Panel className="max-[1199px]:mb-5" title="HISTORY">
        <p className="chaser-prompt p-2.5 text-(length:--fz-4) leading-normal text-white/80">{t('history')}</p>
      </Panel>
      <Panel className="max-[1199px]:mb-5" title="SERVICE">
        <ul className="flex justify-center p-2.5 max-md:flex-col max-md:items-center">
          {SERVICES.map((service) => (
            <li
              key={service}
              className="w-[120px] px-2.5 text-center transition-transform duration-300 hover:scale-110 min-[1200px]:w-20 min-[1401px]:w-[100px] min-[1601px]:w-[120px]"
              title={t('closed')}
            >
              <Drawing alt="" className="h-auto w-full" name={`chaser/service-${service}`} size={[100, 100]} eager />
              <span className="chaser-tech chaser-caption block text-(--cyan-text)" lang="en">
                {service.toUpperCase()}
              </span>
              <span className="sr-only">{t(`nav.${service}`)}，{t('closed')}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  )
}

const COLUMN = 'grid min-w-0 grid-cols-1 content-center gap-2.5 min-[1200px]:p-5'

export default async function ChaserPage() {
  const { nav, chaser } = await getMessages()
  const locale = await getLocale()

  return (
    <NextIntlClientProvider messages={{ nav, chaser }}>
      <SubsetFont locales={[locale]} name="chaser" />
      <SubsetFont locales={[locale]} name="chaserMenu" />
      <IntroProvider>
        <RestorationBar work={CHASER}><IntroSwitch /></RestorationBar>
        <main
          className={cn('chaser overflow-x-clip', tech.variable, serif.variable)}
          data-slot="restored"
          id="main"
          tabIndex={-1}
        >
          <ChaserNav />
          <div className="chaser-frame chaser-lines relative mx-auto mb-[2vh] w-[96%] p-2.5">
            <div className="chaser-grid grid p-2.5 min-[1200px]:min-h-[max(41rem,calc(100svh-var(--museum-bar)-var(--nav)-40px-2vh))] min-[1200px]:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] min-[1200px]:p-0">
              <div className={COLUMN}><AboutColumn /></div>
              <div className={COLUMN}>
                <AgentDesk />
                <AgentCards />
              </div>
              <div className={cn(COLUMN, 'overflow-hidden max-[1199px]:hidden')}>
                <SignalSphere />
                <SignalStream />
              </div>
            </div>
            <PalmIntro font={tech.style.fontFamily} />
          </div>
          <Handler />
        </main>
        <RestorationFooter />
      </IntroProvider>
    </NextIntlClientProvider>
  )
}
