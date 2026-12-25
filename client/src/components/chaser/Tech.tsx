import { cn } from '@/lib/utils'

type Side = 'top' | 'bottom' | 'left' | 'right'

/** 兩端有圓點的裝飾線 */
export function Rules({ sides, className }: { sides: readonly Side[], className?: string }) {
  return sides.map((side) => <i key={side} className={cn('chaser-rule', className)} data-side={side} />)
}

interface PanelProps {
  title?: string
  className?: string
  children?: React.ReactNode
}

/** 有折角的面板；標題列高 50px */
export function Panel({ title, className, children }: PanelProps) {
  return (
    <section className={cn('chaser-corners chaser-panel-flat', className)}>
      {title && (
        <h2
          className="chaser-tech chaser-tech-bold chaser-panel grid h-[50px] place-items-center text-center text-white/90"
          data-size="2"
          lang="en"
        >
          {title}
        </h2>
      )}
      {children}
    </section>
  )
}

interface FieldProps {
  label: string
  /** 內容是英文或數字時用科技字 */
  tech?: boolean
  className?: string
  children: React.ReactNode
}

/** 檔案裡的一欄：標題、內容、底下一條線 */
export function Field({ label, tech = false, className, children }: FieldProps) {
  return (
    <div className={cn('relative px-2.5', className)}>
      <dt className="chaser-tech chaser-tech-bold text-white/90" data-size="2" lang="en">{label}</dt>
      <dd
        className={tech ? 'chaser-tech text-white/80' : 'text-(length:--fz-3) leading-normal text-white/80'}
        data-size={tech ? 3 : undefined}
      >
        {children}
        <Rules sides={['bottom']} />
      </dd>
    </div>
  )
}
