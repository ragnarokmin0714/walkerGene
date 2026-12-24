import { Children } from 'react'
import { bitRows } from '@/lib/bit-text'
import { cn } from '@/lib/utils'

/**
 * 用 0 和 1 拼成的字，沿用 2018 年「關於我們」頁面的標題。
 * 等寬字每個字寬 0.6em，由此算出剛好填滿容器的字級。
 */
export function BitText({ word, className }: { word: string, className?: string }) {
  const rows = bitRows(word)
  const fontSize = `calc(100cqw / ${rows[0].length * 0.6})`

  return (
    <div aria-label={word} className={cn('@container', className)} role="img">
      <div
        aria-hidden="true"
        className="font-mono leading-[1.05] select-none"
        style={{ fontSize }}
        data-decorative
      >
        {Children.toArray(rows.map((row) => (
          <div className="whitespace-pre text-foreground/25">
            {Children.toArray(row.split(/(1+)/).map((run) =>
              run.startsWith('1') ? <b className="font-bold text-hall">{run}</b> : run))}
          </div>
        )))}
      </div>
    </div>
  )
}
