'use client'

import { useTranslations } from 'next-intl'
import { GoldWeb } from '@/effects/gold-web'
import { Curtain } from './Curtain'

const FIELDS = [
  { id: 'email', type: 'email' },
  { id: 'password', type: 'password' },
] as const

const WEB = {}

/** 會員登入。這是展品：欄位全部停用，不會收下任何東西 */
export function MemberDoor({ onClose }: { onClose: () => void }) {
  const t = useTranslations('chaser')

  return (
    <Curtain label={t('door.title')} onClose={onClose}>
      <div aria-hidden="true" className="absolute inset-0"><GoldWeb label="" params={WEB} /></div>
      <form className="relative w-[min(400px,92vw)] text-base" onSubmit={(event) => event.preventDefault()}>
        <h2 className="m-2.5 text-2xl font-bold text-(--gold)">{t('door.title')}</h2>
        <div className="rounded-[5px] border border-black bg-[rgb(62_58_57/60%)] p-[15px]">
          {FIELDS.map(({ id, type }) => (
            <p key={id} className="relative mb-2.5 border border-black">
              <label className="absolute top-[9px] left-1 text-(--gold)" htmlFor={`chaser-${id}`}>{t(`door.${id}`)}</label>
              <input
                className="w-full cursor-not-allowed py-2.5 pr-1 pl-[120px] text-(--gold)"
                id={`chaser-${id}`}
                type={type}
                disabled
              />
            </p>
          ))}
          <p className="flex justify-center gap-1.5">
            <button className="chaser-button" type="button" autoFocus onClick={onClose}>{t('door.cancel')}</button>
            <button className="chaser-button" type="submit" disabled>{t('door.enter')}</button>
          </p>
          <p className="text-center text-white">{t('door.closed')}</p>
        </div>
      </form>
    </Curtain>
  )
}
