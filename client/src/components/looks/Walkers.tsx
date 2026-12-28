import { WALKER } from '@/effects/core/sprites'

/** 兩個行者相隔幾格，一格是幾個像素；相乘是 looks/thesis.css 裡走一輪的距離 */
const GAP = 30
const PIXEL = 2
const [wide, narrow] = WALKER
const [COLUMNS, ROWS] = [wide[0].length, wide.length]

/** 把一格一格的小人換成 SVG 的路徑；眼睛留空，透出紙的顏色 */
const pathOf = (sprite: readonly string[]): string =>
  sprite.flatMap((row, y) => [...row].map((cell, x) => (cell === '#' ? `M${x} ${y}h1v1h-1z` : ''))).join('')

/** 張開腿與併攏腿 */
const POSES = [{ id: 'walker-wide', path: pathOf(wide) }, { id: 'walker-narrow', path: pathOf(narrow) }]

/** 論文稿最下面那條路：一排拄著手杖的行者一直往前走。兩個姿勢輪流出現，動作寫在 looks/thesis.css */
export function Walkers() {
  return (
    <svg aria-hidden="true" className="walkers">
      <defs>
        {POSES.map(({ id, path }) => (
          <pattern key={id} height={ROWS} id={id} patternTransform={`scale(${PIXEL})`} patternUnits="userSpaceOnUse" width={GAP}>
            <path d={path} transform={`translate(${(GAP - COLUMNS) / 2} 0)`} />
          </pattern>
        ))}
      </defs>
      {POSES.map(({ id }) => <rect key={id} fill={`url(#${id})`} height={ROWS * PIXEL} width="100%" />)}
    </svg>
  )
}
