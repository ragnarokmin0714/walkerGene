'use client'

import { HatGlasses, Menu, ShoppingCart } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Drawing } from '@/components/media/Drawing'
import { asset } from '@/lib/base-path'
import { cn } from '@/lib/utils'
import { MemberDoor } from './MemberDoor'

/** 選單上的四個項目；英文小字兩種語言都一樣 */
const ITEMS = [
  { id: 'customize', icon: 'nav-customize', caption: 'CUSTOMIZE' },
  { id: 'market', icon: 'nav-mall', caption: 'MARKET' },
  { id: 'gallery', icon: 'nav-gallery', caption: 'GALLERY' },
  { id: 'about', icon: 'nav-about', caption: 'ABOUT' },
] as const

const BULLET = { '--bullet': `url("${asset('/media/chaser/bullet-hole.svg')}")` } as React.CSSProperties

type Item = (typeof ITEMS)[number]

/** 一個選單項目。除了「關於我們」，其他頁面都沒有搬過來 */
function NavItem({ id, icon, caption }: Item) {
  const t = useTranslations('chaser')
  const isHere = id === 'about'

  return (
    <li
      className="chaser-item"
      data-active={isHere}
      title={isHere ? undefined : t('closed')}
    >
      <span
        aria-current={isHere ? 'page' : undefined}
        className="flex items-center gap-2 whitespace-nowrap max-[768px]:border-b max-[768px]:border-(--gold) max-[768px]:pt-2.5 max-[768px]:pb-1.5 min-[769px]:p-2"
      >
        <Drawing alt="" className="size-9 max-[992px]:hidden" name={`chaser/${icon}`} size={[36, 36]} eager />
        <span className="grid leading-[1.15]">
          {t(`nav.${id}`)}
          <span className="text-[14px]" lang="en">{caption}</span>
        </span>
        {!isHere && <span className="ml-auto text-xs font-normal text-(--gold) min-[769px]:sr-only">{t('closed')}</span>}
      </span>
    </li>
  )
}

/** 會員登入與購物車；購物車裡什麼都沒有 */
function NavIcons({ onMember }: { onMember: () => void }) {
  const t = useTranslations('chaser')

  return (
    <li className="ml-auto flex items-center max-[768px]:ml-0 max-[768px]:pb-5">
      <span className="chaser-item">
        <button aria-label={t('member')} className="block cursor-pointer p-2.5" type="button" onClick={onMember}>
          <HatGlasses aria-hidden="true" className="size-[26px]" />
        </button>
      </span>
      <span className="chaser-item">
        <button aria-describedby="chaser-cart" aria-label={t('cart')} className="block cursor-pointer p-2.5" type="button">
          <ShoppingCart aria-hidden="true" className="size-6" fill="currentColor" />
        </button>
        <span className="chaser-cart">
          <span className="block px-7 py-2.5 leading-[1.5]" id="chaser-cart">{t('emptyCart')}</span>
          <span className="chaser-checkout" title={t('closed')}>{t('checkout')}</span>
        </span>
        <span
          aria-hidden="true"
          className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-(--gold) text-sm leading-none text-black shadow-[0_0_3px_rgb(255_255_255/80%)]"
        >
          0
        </span>
      </span>
    </li>
  )
}

/** 舊站自己的選單列；手機上收成三條線 */
export function ChaserNav() {
  const t = useTranslations('chaser')
  const [open, setOpen] = useState(false)
  const [door, setDoor] = useState(false)

  return (
    <nav
      aria-label={t('navLabel')}
      className="sticky top-(--museum-bar) z-40 h-(--nav) font-bold text-white shadow-[0_0_5px_rgb(0_0_0/50%)] max-[768px]:bg-(--slate) min-[769px]:bg-[rgb(62_58_57/80%)] min-[769px]:backdrop-blur-[2px]"
      style={BULLET}
    >
      <button
        aria-controls="chaser-menu"
        aria-expanded={open}
        aria-label={t('menu')}
        className="grid size-[50px] cursor-pointer place-items-center min-[769px]:hidden"
        type="button"
        onClick={() => setOpen(!open)}
      >
        <Menu className="size-6" />
      </button>
      <ul
        className={cn(
          'min-[769px]:flex min-[769px]:h-full min-[769px]:items-center min-[769px]:px-[30px] min-[769px]:text-[18px] min-[993px]:text-[20px]',
          'max-[768px]:absolute max-[768px]:inset-x-0 max-[768px]:top-full max-[768px]:bg-(--slate) max-[768px]:px-[30px] max-[768px]:text-base max-[768px]:transition-[opacity,visibility] max-[768px]:duration-300',
          !open && 'max-[768px]:invisible max-[768px]:opacity-0',
        )}
        id="chaser-menu"
      >
        <li className="max-[768px]:grid max-[768px]:justify-items-center min-[769px]:mr-2.5 min-[993px]:mr-5 min-[1201px]:mr-10">
          <Drawing
            alt="Chaser — The Secret Service"
            className="h-10 w-auto max-[768px]:my-2.5 min-[769px]:h-[50px] min-[993px]:h-[60px]"
            name="chaser/logo"
            size={[175, 60]}
            eager
          />
        </li>
        {ITEMS.map((item) => <NavItem key={item.id} {...item} />)}
        <NavIcons onMember={() => setDoor(true)} />
      </ul>
      {door && <MemberDoor onClose={() => setDoor(false)} />}
    </nav>
  )
}
