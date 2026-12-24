'use client'

import { useEffect, useRef } from 'react'
import { findMedia, mediaUrl } from '@/lib/media'
import { useMotion } from '@/lib/preferences'
import { cn } from '@/lib/utils'

interface LoopVideoProps {
  id: string
  alt: string
  className?: string
}

/** 無聲循環短片：看得到才播放，停用動態效果時停在第一格。對螢幕閱讀器來說是一張有說明的圖 */
export function LoopVideo({ id, alt, className }: LoopVideoProps) {
  const ref = useRef<HTMLVideoElement>(null)
  const motion = useMotion()
  const { width, height } = findMedia(id)

  useEffect(() => {
    const video = ref.current

    if (!video) return undefined

    if (!motion) {
      video.pause()

      return undefined
    }

    const observer = new IntersectionObserver(([entry]) => {
      // 瀏覽器可能因為省電模式拒絕播放，這時留在封面圖就好
      if (entry.isIntersecting) video.play().catch(() => undefined)
      else video.pause()
    })

    observer.observe(video)

    return () => observer.disconnect()
  }, [motion])

  return (
    <div aria-label={alt} role="img">
      <video
        ref={ref}
        aria-hidden="true"
        className={cn('block', className)}
        height={height}
        poster={mediaUrl(`${id}.webp`)}
        preload="none"
        src={mediaUrl(`${id}.mp4`)}
        width={width}
        loop
        muted
        playsInline
      />
    </div>
  )
}
