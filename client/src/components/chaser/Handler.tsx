'use client'

import { ArrowBigDown, ArrowBigLeft, ArrowBigRight, ArrowBigUp, CircleX } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Drawing } from '@/components/media/Drawing'
import { isSecret, remember, SECRET_CODE } from '@/lib/secret-code'
import { ChatWindow } from './ChatWindow'
import { Coupon } from './Coupon'

/** 進來幾毫秒之後，特務開口 */
const GREETING = 5000

const KEY_CAPS: Readonly<Record<string, React.ReactNode>> = {
  ArrowUp: <ArrowBigUp />, ArrowDown: <ArrowBigDown />, ArrowLeft: <ArrowBigLeft />, ArrowRight: <ArrowBigRight />,
}

const CAPS = SECRET_CODE.map((key, i) => ({ id: `${key}-${i}`, key }))

/** 泡泡裡的十個鍵；沒有鍵盤的人按一下泡泡就好 */
function CodeKeys() {
  return (
    <span aria-hidden="true" className="flex items-center [&_svg]:size-4 [&_svg]:fill-current">
      {CAPS.map(({ id, key }) => (
        <span key={id}>{KEY_CAPS[key] ?? <i className="chaser-key">{key.toUpperCase()}</i>}</span>
      ))}
    </span>
  )
}

/** 依序按對十個鍵就呼叫 onMatch */
function useSecretCode(onMatch: () => void) {
  const keys = useRef<readonly string[]>([])

  useEffect(() => {
    const press = ({ key }: KeyboardEvent) => {
      keys.current = remember(keys.current, key)
      if (isSecret(keys.current)) onMatch()
    }

    window.addEventListener('keydown', press)

    return () => window.removeEventListener('keydown', press)
  }, [onMatch])
}

/** 站在右下角的特務：頭會轉，過一會兒告訴你一組密碼；旁邊是對話視窗 */
export function Handler() {
  const t = useTranslations('chaser.bot')
  const [greeting, setGreeting] = useState(false)
  const [coupon, setCoupon] = useState(false)
  const openCoupon = useCallback(() => setCoupon(true), [])
  const closeCoupon = useCallback(() => setCoupon(false), [])

  useSecretCode(openCoupon)
  useEffect(() => {
    const timer = setTimeout(() => setGreeting(true), GREETING)

    return () => clearTimeout(timer)
  }, [])

  return (
    <aside aria-label={t('label')} className="chaser-handler">
      <button aria-label={t('avatar')} className="chaser-avatar" type="button" onClick={() => setGreeting(true)}>
        <Drawing alt="" className="chaser-avatar-body" name="chaser/handler-body" size={[100, 129]} eager />
        <Drawing alt="" className="chaser-avatar-head" name="chaser/handler-head" size={[24, 24]} eager />
        <Drawing alt="" className="chaser-avatar-hat" name="chaser/handler-hat" size={[54, 30]} eager />
      </button>
      <div className="chaser-greeting" data-shown={greeting || undefined} inert={!greeting}>
        <button aria-label={t('code')} className="cursor-pointer" type="button" onClick={openCoupon}><CodeKeys /></button>
        <button
          aria-label={t('dismiss')}
          className="absolute top-0 right-0 cursor-pointer p-2.5"
          type="button"
          onClick={() => setGreeting(false)}
        >
          <CircleX className="size-4" />
        </button>
      </div>
      <ChatWindow />
      {coupon && <Coupon onClose={closeCoupon} />}
    </aside>
  )
}
