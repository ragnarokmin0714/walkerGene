'use client'

import { ChevronUp, MessagesSquare, Send } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'

interface Message {
  id: number
  from: 'bot' | 'user'
  text: string
}

/** 當年資料庫裡只有這一個關鍵字；三種語言的招呼都認得 */
const HELLO = /你好|哈囉|hello|\bhi\b|こんにち[はわ]/i

/** 寫訊息的那一列；按 Enter 或紙飛機送出 */
function Compose({ onSend }: { onSend: (text: string) => void }) {
  const t = useTranslations('chaser.bot')
  const [draft, setDraft] = useState('')

  return (
    <form
      className="flex h-[50px] shrink-0 p-0.5"
      onSubmit={(event) => {
        event.preventDefault()
        if (!draft.trim()) return

        onSend(draft.trim())
        setDraft('')
      }}
    >
      <input
        aria-label={t('write')}
        autoComplete="off"
        className="w-full min-w-0 p-1 text-sm text-white outline-none"
        maxLength={200}
        value={draft}
        onChange={({ target }) => setDraft(target.value)}
      />
      <button aria-label={t('send')} className="cursor-pointer px-3 text-white" type="submit"><Send className="size-5" /></button>
    </form>
  )
}

/** 從畫面右下角滑上來的對話視窗。訊息只留在這一頁，不會送出去 */
export function ChatWindow() {
  const t = useTranslations('chaser.bot')
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<readonly Message[]>([{ id: 0, from: 'bot', text: t('hello') }])
  const body = useRef<HTMLOListElement>(null)

  useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight
  }, [messages])

  const send = (text: string) => setMessages((list) => [
    ...list,
    { id: list.length, from: 'user', text },
    { id: list.length + 1, from: 'bot', text: t(HELLO.test(text) ? 'hello' : 'puzzled') },
  ])

  return (
    <section className="chaser-chat" data-open={open || undefined}>
      <button
        aria-expanded={open}
        aria-label={`CHASER ${t('window')}`}
        className="chaser-chat-head"
        type="button"
        onClick={() => setOpen(!open)}
      >
        <MessagesSquare aria-hidden="true" className="size-5 min-[769px]:hidden" />
        <span className="chaser-chat-title text-sm" lang="en">CHASER</span>
        <ChevronUp aria-hidden="true" className="chaser-chat-arrow absolute right-3 size-4" />
      </button>
      <div className="chaser-chat-inner" inert={!open}>
        <ol ref={body} aria-live="polite" className="chaser-chat-body" tabIndex={0}>
          {messages.map(({ id, from, text }) => <li key={id} data-from={from}>{text}</li>)}
        </ol>
        <Compose onSend={send} />
      </div>
    </section>
  )
}
