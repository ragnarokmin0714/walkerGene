import { cn } from '@/lib/utils'

/** 每個字母歪的角度與高低；輪流用，看起來就像隨手貼的 */
const TILTS = [[-5, 2], [4, -3], [-2, 4], [6, 0], [-6, -2], [3, 3], [-3, -4]] as const

interface CutLettersProps {
  children: string
  as?: 'h1' | 'h2' | 'span'
  className?: string
}

/** 剪紙字：一個字母一片紙，捲到時一片一片甩進來；讀字軟體讀到的是整個詞 */
export function CutLetters({ children, as: Tag = 'h2', className }: CutLettersProps) {
  const letters = Array.from(children, (letter, i) => ({ id: `${letter}-${i}`, letter, tilt: TILTS[i % TILTS.length], i }))

  return (
    <Tag className={cn('cut-letters', className)} lang="en">
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" className="flex flex-wrap justify-center">
        {letters.map(({ id, letter, tilt: [turn, lift], i }) => (
          <i
            key={id}
            data-space={letter === ' ' || undefined}
            style={{ '--turn': `${turn}deg`, '--lift': `${lift / 100}em`, '--i': i } as React.CSSProperties}
          >
            {letter}
          </i>
        ))}
      </span>
    </Tag>
  )
}
