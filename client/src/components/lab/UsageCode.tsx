'use client'

import { Check, ChevronRight, Copy } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'

interface UsageCodeProps {
  code: string
  open: boolean
  onToggle: (open: boolean) => void
}

/** 目前設定對應的程式碼，可以整段複製到別的頁面 */
export function UsageCode({ code, open, onToggle }: UsageCodeProps) {
  const t = useTranslations('lab.usage')
  const codeRef = useRef<HTMLPreElement>(null)
  // 記住處理過的是哪一段；設定一改，按鈕就回到「複製」
  const [done, setDone] = useState<{ code: string, message: 'copied' | 'selected' } | null>(null)
  const message = done?.code === code ? done.message : null

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setDone({ code, message: 'copied' })
    } catch {
      // 不是 https 或使用者不允許時沒有剪貼簿，改成幫忙選取
      if (codeRef.current) getSelection()?.selectAllChildren(codeRef.current)
      setDone({ code, message: 'selected' })
    }
  }

  return (
    <details
      className="group relative min-w-0 xl:col-span-2"
      open={open}
      onToggle={({ currentTarget }) => onToggle(currentTarget.open)}
    >
      <summary className="flex min-h-8 w-fit cursor-pointer list-none items-center gap-1 text-sm text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-4 transition-transform group-open:rotate-90" aria-hidden />
        {t('show')}
      </summary>
      <Button className="absolute top-0 right-0" variant="secondary" onClick={copy}>
        {message ? <Check /> : <Copy />}
        <span aria-live="polite">{t(message ?? 'copy')}</span>
      </Button>
      <pre
        ref={codeRef}
        className="mt-3 max-h-96 overflow-auto rounded-lg border border-line bg-black/30 p-4 font-mono text-sm leading-relaxed"
        tabIndex={0}
      >
        {code}
      </pre>
    </details>
  )
}
