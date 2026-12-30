import { Link } from '@/i18n/navigation'

interface WallPanelProps {
  /** 館藏編號，從 1 開始；同時決定顏色 */
  number: number
  slug: string
  name: string
  medium: string
  /** 標題列右邊的數字，例如「79 次提交」 */
  figure: string
  /** 可以直接玩的作品多一個小牌子 */
  badge?: string
  /** 這塊面板在畫什麼 */
  caption: string
  /** 右下角的規模 */
  size: string
  children: React.ReactNode
}

/** 牆上的一塊：標題列、正在動的內容、下面一行說明；名字點進那件作品 */
export function WallPanel({ number, slug, name, medium, figure, badge, caption, size, children }: WallPanelProps) {
  return (
    <li data-panel={slug} data-slot="wall-panel" data-tint={number}>
      <div className="wall-bar">
        <span aria-hidden="true" className="wall-chip">{String(number).padStart(2, '0')}</span>
        <h2><Link href={`/works/${slug}`}>{name}</Link></h2>
        <p className="wall-medium">{medium}</p>
        {badge && <p className="wall-badge">{badge}</p>}
        <p className="wall-figure">{figure}</p>
      </div>
      <div className="wall-body">{children}</div>
      <div className="wall-foot">
        <p>{caption}</p>
        <p>{size}</p>
      </div>
    </li>
  )
}
