'use client'

import { Menu } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { LanguageLinks } from './LanguageLinks'
import { NavLinks } from './NavLinks'

/** 手機版選單 */
export function MobileMenu() {
  const t = useTranslations('nav')
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label={t('open')}
        className="lg:hidden"
        render={<Button size="icon-lg" variant="ghost" />}
      >
        <Menu />
      </SheetTrigger>
      <SheetContent closeLabel={t('close')} side="right">
        <SheetTitle className="px-6 pt-5 text-lg">{t('label')}</SheetTitle>
        <nav aria-label={t('label')} className="px-6">
          <NavLinks
            className="grid divide-y"
            itemClassName="py-4 text-lg"
            onNavigate={() => setOpen(false)}
          />
        </nav>
        <LanguageLinks
          className="mx-6 gap-6 sm:hidden"
          itemClassName="py-4 text-lg"
          full
          onNavigate={() => setOpen(false)}
        />
      </SheetContent>
    </Sheet>
  )
}
