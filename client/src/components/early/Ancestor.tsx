import { ArrowRight } from 'lucide-react'
import { getFormatter, getLocale } from 'next-intl/server'
import { Picture } from '@/components/media/Picture'
import { HexMark } from '@/components/site/HexMark'
import type { EarlyWork } from '@/content/early'
import { Link } from '@/i18n/navigation'
import { joinList } from '@/lib/list'
import { BitText } from './BitText'

/** 每一代留下來最好認的東西 */
function Relic({ relic }: { relic: EarlyWork['relic'] }) {
  if (relic === 'bits') {
    return (
      <div className="dark bg-vitrine p-5">
        <BitText word="CHASER" />
      </div>
    )
  }

  if (relic === 'logo') {
    return (
      <div className="border-[0.6rem] border-frame bg-[#f5f3ed] p-6 shadow-frame">
        <Picture alt="" className="h-auto w-full" id="walkergene-logo" sizes="(min-width: 64rem) 22rem, 80vw" />
      </div>
    )
  }

  if (relic === 'drafts') {
    return (
      <div className="grid gap-4 py-2 *:w-[88%] *:border-[0.4rem] *:border-frame *:shadow-frame">
        <div className="-rotate-2"><Picture alt="" className="h-auto w-full" id="draft-red" sizes="(min-width: 64rem) 20rem, 75vw" /></div>
        <div className="rotate-2 justify-self-end"><Picture alt="" className="h-auto w-full" id="draft-white" sizes="(min-width: 64rem) 20rem, 75vw" /></div>
      </div>
    )
  }

  return relic === 'mark' ? <HexMark className="mx-auto h-52" /> : null
}

/** 家譜上的一代：左邊年月，中間說明，右邊是那一代的遺物 */
export async function Ancestor({ work }: { work: EarlyWork }) {
  const locale = await getLocale()
  const format = await getFormatter()
  const date = format.dateTime(new Date(work.date), {
    year: 'numeric',
    ...(work.date.includes('-') && { month: 'long' }),
  })

  return (
    <li className="reveal relative grid gap-x-14 gap-y-6 border-l-2 border-hall/40 pb-20 pl-8 last:border-transparent lg:grid-cols-[minmax(0,1fr)_22rem] lg:pl-14">
      <span aria-hidden="true" className="hexagon absolute top-1 -left-[1.06rem] h-7 w-8 bg-hall" />
      <div className="grid max-w-[40rem] content-start gap-4">
        <time className="font-heading text-xl font-bold text-hall" dateTime={work.date}>{date}</time>
        <h2 className="text-3xl">{work.title[locale]}</h2>
        <p className="text-sm text-muted-foreground">{joinList(locale, work.medium)}</p>
        {work.text[locale].map((paragraph) => <p key={paragraph} className="text-lg">{paragraph}</p>)}
        <div className="flex flex-wrap gap-x-8 gap-y-3 empty:hidden">
          {work.doors?.map(({ href, text }) => (
            <Link key={href} className="flex items-center gap-2 underline decoration-hall underline-offset-6 hover:text-hall" href={href}>
              {text[locale]}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          ))}
        </div>
      </div>
      <div className="self-center max-lg:max-w-[24rem]">
        <Relic relic={work.relic} />
      </div>
    </li>
  )
}
