'use client'

import { useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import { hallHref, HALLS } from '@/lib/halls'
import { cn } from '@/lib/utils'

interface NavLinksProps {
  className?: string
  itemClassName?: string
  onNavigate?: () => void
}

/** 展區連結；目前所在的展區，六角形會填滿 */
export function NavLinks({ className, itemClassName, onNavigate }: NavLinksProps) {
  const t = useTranslations('nav')
  const pathname = usePathname()

  return (
    <ul className={className}>
      {HALLS.map((hall) => {
        const href = hallHref(hall)
        const isActive = pathname === href || pathname.startsWith(`${href}/`)

        return (
          <li key={hall} data-hall={hall}>
            <Link
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'group flex items-center gap-2.5 py-2 text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground',
                itemClassName,
              )}
              data-slot="nav-link"
              href={href}
              onClick={onNavigate}
            >
              <span className="hexagon grid h-3 w-3.5 place-items-center bg-hall">
                <span className="hexagon h-2 w-[0.6rem] bg-background transition-transform group-hover:scale-0 group-aria-[current=page]:scale-0" />
              </span>
              {t(hall)}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
