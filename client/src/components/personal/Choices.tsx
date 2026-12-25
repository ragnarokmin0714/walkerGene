'use client'

import { useState } from 'react'

interface ChoicesProps {
  label: string
  items: readonly string[]
  className: string
  /** 一開始選哪一個；沒給就都沒選 */
  initial?: string
}

/** 一排選項。和原站一樣，選了只會換顏色，不會真的篩選 */
export function Choices({ label, items, className, initial }: ChoicesProps) {
  const [chosen, setChosen] = useState(initial)

  return (
    <div aria-label={label} className={className} role="group">
      {items.map((item) => (
        <button key={item} aria-pressed={item === chosen} type="button" onClick={() => setChosen(item)}>{item}</button>
      ))}
    </div>
  )
}

const PAGES = ['1', '2', '3', '4', '5', '6', '12'] as const

/** 頁碼；6 和 12 之間用 CSS 補上點點 */
export const Pages = () => <Choices className="wg-pages" items={PAGES} label="Pages" />
