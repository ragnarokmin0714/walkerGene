import Image from 'next/image'
import { asset } from '@/lib/base-path'

interface DrawingProps {
  /** public/media 底下的 SVG，不含副檔名 */
  name: string
  alt: string
  /** 圖的原始長寬，用來保留版位 */
  size: readonly [number, number]
  className?: string
  eager?: boolean
}

/** 向量圖不需要轉檔，直接使用原始檔 */
export function Drawing({ name, alt, size: [width, height], className, eager = false }: DrawingProps) {
  return (
    <Image
      alt={alt}
      className={className}
      height={height}
      loading={eager ? 'eager' : 'lazy'}
      src={asset(`/media/${name}.svg`)}
      width={width}
      unoptimized
    />
  )
}
