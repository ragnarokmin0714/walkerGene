import { paint, type Shape } from '../svg'

interface Wire {
  /** 走的路徑，單位是 1080 × 1350 的版面 */
  d: string
  color: string
  /** 上面有幾個點在走，走一趟幾秒 */
  dots: number
  seconds: number
}

const [VIOLET, GREEN, TEAL, BLUE, ORANGE, DEEP] = ['#8a6bd6', '#7fa263', '#3d8d7c', '#5b7db5', '#d98a45', '#5b3f9e']

/** 左邊四條：地形上的四個最高點，各連到表格的一列 */
const REGIONS: readonly Wire[] = [
  { d: 'M420 690C330 700 210 690 130 716C30 746 30 800 32 876C32 920 60 938 92 938', color: VIOLET, dots: 7, seconds: 7 },
  { d: 'M350 712C240 716 190 704 110 734C46 760 44 820 44 890C46 960 60 982 92 982', color: GREEN, dots: 7, seconds: 8 },
  { d: 'M366 696C320 726 210 712 130 738C62 762 56 830 56 900C56 1000 66 1026 92 1026', color: TEAL, dots: 7, seconds: 9 },
  { d: 'M540 734C420 742 260 722 150 742C80 760 68 830 68 910C66 1040 70 1070 92 1070', color: BLUE, dots: 7, seconds: 10 },
]

/** 上半部：價格條 → 要試的兩排數字 → 相乘 → 每一種搭配 → 地形 */
const SEARCH: readonly Wire[] = [
  { d: 'M149 268C130 282 60 276 52 306L52 362', color: DEEP, dots: 3, seconds: 4 },
  ...[292, 306, 320].map((y): Wire => ({ d: `M378 ${y}C410 ${y} 410 332 444 332`, color: VIOLET, dots: 1, seconds: 2.6 })),
  ...[348, 362, 376].map((y): Wire => ({ d: `M378 ${y}C410 ${y} 410 334 444 334`, color: TEAL, dots: 1, seconds: 3.1 })),
  ...[290, 305, 320, 335, 350, 365].map((y, i): Wire => ({ d: `M486 332C514 332 510 ${y} 538 ${y}`, color: i % 2 ? TEAL : VIOLET, dots: 1, seconds: 2.4 })),
  ...[290, 305, 320, 335, 350, 365].map((y, i): Wire => ({ d: `M676 ${y}C716 ${y} 716 332 758 332`, color: i % 2 ? GREEN : VIOLET, dots: 1, seconds: 2.8 })),
  { d: 'M760 332L760 424C700 440 560 440 500 600', color: DEEP, dots: 5, seconds: 5 },
  { d: 'M760 424C620 440 420 440 330 640', color: TEAL, dots: 4, seconds: 6 },
  { d: 'M760 424C800 440 830 540 800 660', color: GREEN, dots: 4, seconds: 4 },
]

/** 右邊那條橘線：留著沒看的 96 小時，最後才送進考場 */
const EXAM: readonly Wire[] = [
  { d: 'M1018 268C1050 266 1054 284 1054 310L1054 1000C1054 1040 1010 1048 970 1048C930 1050 930 1092 850 1094C780 1094 742 1070 734 1048', color: ORANGE, dots: 12, seconds: 14 },
  { d: 'M628 938C670 938 684 950 685 1000', color: DEEP, dots: 2, seconds: 2.6 },
  { d: 'M628 938C680 938 690 918 736 918', color: VIOLET, dots: 2, seconds: 2.6 },
  { d: 'M680 1090C676 1108 560 1106 480 1108C380 1110 300 1108 296 1142', color: VIOLET, dots: 5, seconds: 5 },
  { d: 'M692 1090C696 1112 740 1100 780 1116C806 1126 818 1130 818 1142', color: ORANGE, dots: 3, seconds: 4 },
]

const WIRES = [...REGIONS, ...SEARCH, ...EXAM]

/** 每條線先畫一遍，再放上沿著它走的點；起點錯開，看起來才是一直在流 */
export function drawWires(selector: string): void {
  paint(selector, WIRES.map(({ d, color }): Shape => ({ tag: 'path', d, stroke: color, 'stroke-width': 1.6, fill: 'none' })))

  const board = document.querySelector<SVGSVGElement>(selector)

  if (!board) return

  for (const { d, color, dots, seconds } of WIRES) {
    for (let i = 0; i < dots; i++) {
      const [dot, move] = (['circle', 'animateMotion'] as const).map((tag) => document.createElementNS(board.namespaceURI, tag))

      dot.setAttribute('r', '4')
      dot.setAttribute('fill', color)
      dot.setAttribute('stroke', '#fbfbf6')
      dot.setAttribute('stroke-width', '1.2')
      move.setAttribute('path', d)
      move.setAttribute('dur', `${seconds}s`)
      move.setAttribute('begin', `${(-seconds * i / dots).toFixed(2)}s`)
      move.setAttribute('repeatCount', 'indefinite')
      dot.append(move)
      board.append(dot)
    }
  }

  // 停用動態時，點停在線上不動
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const sync = () => still.matches ? board.pauseAnimations() : board.unpauseAnimations()

  still.addEventListener('change', sync)
  sync()
}
