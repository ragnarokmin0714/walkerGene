import { cn } from '@/lib/utils'

interface VitrineProps {
  title: string
  lead?: string
  className?: string
  children: React.ReactNode
}

/**
 * 展示櫃：日夜都是暗的，裡面的文字與顏色一律用夜間館的值。
 * 團隊看板與論文稿會把它換成紙面；內容非要暗底不可時，自己再包一層 .dark。
 */
export function Vitrine({ title, lead, className, children }: VitrineProps) {
  return (
    <section
      className={cn(
        'dark grid min-w-0 content-start gap-6 border border-line bg-vitrine p-[clamp(1.25rem,3vw,2.5rem)] text-foreground',
        className,
      )}
      data-slot="vitrine"
    >
      <header className="grid gap-1" data-slot="vitrine-header">
        <h2 className="text-2xl">{title}</h2>
        {lead && <p className="text-muted-foreground">{lead}</p>}
      </header>
      {children}
    </section>
  )
}
