'use client'

import { Info } from 'lucide-react'
import { LanguageLinks } from '@/components/site/LanguageLinks'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

interface NotesSheetProps {
  label: string
  closeLabel: string
  children: React.ReactNode
}

/** 按「還原說明」從右邊拉出來的一張紙；手機放不下的語言連結也放在這裡 */
export function NotesSheet({ label, closeLabel, children }: NotesSheetProps) {
  return (
    <Sheet>
      <SheetTrigger aria-label={label} render={<Button className="max-sm:px-2" size="lg" variant="ghost" />}>
        <Info />
        <span className="max-sm:hidden">{label}</span>
      </SheetTrigger>
      <SheetContent
        className="overflow-y-auto overscroll-contain px-6 pt-5 pb-10 data-[side=right]:w-[min(30rem,92vw)] data-[side=right]:sm:max-w-none"
        closeLabel={closeLabel}
        side="right"
      >
        <SheetTitle className="pr-10 text-xl font-bold">{label}</SheetTitle>
        <LanguageLinks className="gap-5 md:hidden" itemClassName="py-2 text-base" full />
        {children}
      </SheetContent>
    </Sheet>
  )
}
