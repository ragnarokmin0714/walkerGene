import type { Hall } from '@/lib/halls'
import { HereMark } from './HereMark'

interface HallHeaderProps {
  hall: Hall
  title: string
  lead: string
}

/** 展區入口的標題牆 */
export function HallHeader({ hall, title, lead }: HallHeaderProps) {
  return (
    <header className="wall flex flex-wrap items-center gap-x-10 gap-y-6 pt-12 pb-10 lg:pt-16">
      <HereMark className="h-24 lg:h-32" hall={hall} />
      <div className="grid min-w-0 flex-[1_1_20rem] gap-3">
        <h1 className="text-[clamp(2.5rem,1.6rem+3vw,4.25rem)]">{title}</h1>
        <p className="max-w-[40rem] text-lg text-muted-foreground">{lead}</p>
      </div>
    </header>
  )
}
