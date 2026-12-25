import { bitRows } from '@/lib/bit-text'
import { cn } from '@/lib/utils'

/** 一列切成連續的 1 和其他；at 是起點 */
const runs = (row: string) =>
  [...row.matchAll(/1+|[^1]+/g)].map(({ 0: text, index }) => ({ at: index, text }))

/**
 * 用 0 和 1 拼成的字，沿用 2018 年「關於我們」頁面的標題。
 * 等寬字每個字寬 0.6em，由此算出剛好填滿容器的字級。
 */
export function BitText({ word, className }: { word: string, className?: string }) {
  const rows = bitRows(word)
  const lines = rows.map((row, top) => ({ top, parts: runs(row) }))
  const fontSize = `calc(100cqw / ${rows[0].length * 0.6})`

  return (
    <div aria-label={word} className={cn('@container', className)} role="img">
      <div
        aria-hidden="true"
        className="font-mono leading-[1.05] select-none"
        style={{ fontSize }}
        data-decorative
      >
        {lines.map(({ top, parts }) => (
          <div key={top} className="whitespace-pre text-foreground/25">
            {parts.map(({ at, text }) => (
              <span key={at} className={text.startsWith('1') ? 'font-bold text-hall' : undefined}>{text}</span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
