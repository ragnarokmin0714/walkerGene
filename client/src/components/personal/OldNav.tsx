'use client'

import { useEffect, useRef, useState } from 'react'
import { Picture } from '@/components/media/Picture'
import { Link, usePathname } from '@/i18n/navigation'
import { LetterG, LetterT, RoundCart, RoundHelix, RoundPlus } from './icons'

const HOME = '/early/walkergene'
const PAGES = [
  { name: 'Gallery', href: `${HOME}/gallery`, Letter: LetterG },
  { name: 'Travel', href: `${HOME}/travel`, Letter: LetterT },
] as const

/** 放大鏡：外圈和握把都用 CSS 畫 */
const Magnifier = () => <span aria-hidden="true" className="wg-magnifier" />

/** 電腦版的搜尋：滑過六角形，輸入框就從裡面伸出來。原站沒有搜尋功能，這裡也沒有 */
function HexSearch() {
  return (
    <label className="wg-nav-item wg-search">
      <span className="wg-hex"><Magnifier /></span>
      <span className="wg-nav-label">Search</span>
      <input autoComplete="off" placeholder="google" type="text" />
    </label>
  )
}

/** 手機版的搜尋：按放大鏡，輸入框從右邊滑出來 */
function PhoneSearch({ open, onToggle }: { open: boolean, onToggle: () => void }) {
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) input.current?.focus()
  }, [open])

  return (
    <div className="wg-phone-search" data-open={open || undefined}>
      <button aria-expanded={open} aria-label="Search" type="button" onClick={onToggle}><Magnifier /></button>
      <input
        ref={input}
        aria-label="Search"
        autoComplete="off"
        disabled={!open}
        placeholder="google"
        type="text"
      />
    </div>
  )
}

/** 2018 年的選單：六角形、一道掃過去的光，手機上是會變成叉叉的三條線 */
export function OldNav() {
  const path = usePathname().replace(/\/$/, '')
  const [open, setOpen] = useState<'menu' | 'search' | null>(null)
  const toggle = (panel: 'menu' | 'search') => setOpen(open === panel ? null : panel)
  const close = () => setOpen(null)
  const current = (href: string) => path === href ? 'page' as const : undefined

  return (
    <nav aria-label="WalkerGene 2018" className="wg-nav">
      <div className="wg-nav-row">
        <Link aria-label="WalkerGene 2018, home" className="wg-logo" href={HOME} onClick={close}>
          <Picture alt="" className="h-auto w-full" id="walkergene-logo" sizes="100px" eager />
        </Link>
        <PhoneSearch open={open === 'search'} onToggle={() => toggle('search')} />
        <div className="wg-menu" data-open={open === 'menu' || undefined}>
          {PAGES.map(({ name, href, Letter }) => (
            <Link key={name} aria-current={current(href)} className="wg-nav-item" href={href} onClick={close}>
              <span className="wg-hex"><Letter className="wg-letter" /></span>
              <span className="wg-nav-label">{name}</span>
            </Link>
          ))}
          <HexSearch />
          <Link
            aria-current={current(`${HOME}/login`)}
            className="wg-nav-item wg-nav-icon"
            href={`${HOME}/login`}
            onClick={close}
          >
            <RoundHelix />
            <span className="wg-nav-label">Login</span>
          </Link>
          <span className="wg-nav-item wg-nav-icon"><RoundCart /><span className="wg-nav-label">Cart</span></span>
          <span className="wg-nav-item wg-nav-icon"><RoundPlus /><span className="wg-nav-label">Upload</span></span>
        </div>
        <button
          aria-expanded={open === 'menu'}
          aria-label="Menu"
          className="wg-burger"
          type="button"
          onClick={() => toggle('menu')}
        >
          <span /><span /><span />
        </button>
      </div>
    </nav>
  )
}
