'use client'

import { Play } from 'lucide-react'
import { useState } from 'react'
import { Picture } from '@/components/media/Picture'
import { Button } from '@/components/ui/button'

interface TryOutProps {
  url: string
  /** 開始之前墊在後面的截圖 */
  cover: string
  text: { title: string, start: string, warning: string, note: string, openTab: string }
}

/**
 * 內嵌試玩。按下開始之前完全不連線；載入後關在 sandbox 裡，
 * 只給它執行程式、存自己的進度和下載檔案的權限。
 */
export function TryOut({ url, cover, text }: TryOutProps) {
  const [started, setStarted] = useState(false)

  return (
    <div className="grid gap-4">
      <div className="relative grid h-[min(80svh,46rem)] place-items-center overflow-hidden border border-vitrine-line bg-vitrine text-[#e6ecea]">
        {started
          ? (
            <iframe
              allow="fullscreen; clipboard-write"
              className="size-full"
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-same-origin allow-downloads allow-popups"
              src={url}
              title={text.title}
            />
          )
          : (
            <div className="grid justify-items-center gap-5 px-6 text-center">
              <Picture
                alt=""
                className="absolute inset-0 size-full object-cover object-left-top opacity-20"
                id={cover}
                sizes="(min-width: 64rem) 80rem, 92vw"
              />
              <Button
                className="relative h-12 bg-[#ffc02e] px-7 text-base text-[#152023] hover:bg-[#ffd75a]"
                onClick={() => setStarted(true)}
              >
                <Play className="size-5 fill-current" />
                {text.start}
              </Button>
              <p className="relative max-w-[26rem] text-sm">{text.warning}</p>
            </div>
          )}
      </div>
      <p className="flex flex-wrap justify-between gap-x-8 gap-y-2 text-sm text-muted-foreground">
        <span>{text.note}</span>
        <a className="underline underline-offset-4 hover:text-foreground" href={url} rel="noreferrer" target="_blank">
          {text.openTab}
        </a>
      </p>
    </div>
  )
}
