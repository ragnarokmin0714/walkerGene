import { SIGNAL } from '@/content/chaser'

const STEP = 11.25
/** 前 15 圈左右轉，後 17 圈上下轉，和原版的 32 個圓圈相同 */
const TURNS = Array.from({ length: 32 }, (_, i) =>
  i < 15 ? `rotateY(${(i + 1) * STEP}deg)` : `rotateX(${180 + (i - 15) * STEP}deg)`)

/** 綠色的線框球 */
export function SignalSphere() {
  return (
    <div aria-hidden="true" className="chaser-sphere">
      {TURNS.map((turn) => <span key={turn} style={{ '--turn': turn } as React.CSSProperties} />)}
    </div>
  )
}

/** 往上跑的 0 和 1，拼成一段一段的 CHA 與 SER */
export function SignalStream() {
  return (
    <div aria-hidden="true" className="chaser-column mt-2.5 h-[300px] overflow-hidden px-5" data-decorative>
      <div
        className="chaser-tech chaser-tech-bold chaser-stream text-center text-(--signal)"
        style={{ '--rows': SIGNAL.length } as React.CSSProperties}
      >
        {[0, 1].map((copy) => (
          <pre key={copy} className="font-[inherit]">{SIGNAL.join('\n')}{'\n'}</pre>
        ))}
      </div>
    </div>
  )
}
