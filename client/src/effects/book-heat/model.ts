import type { Random } from '../core/random'

/** 畫面上放幾根蠟燭 */
export const SHOWN = 64

export interface Bar {
  open: number
  high: number
  low: number
  close: number
}

/** 一堆還沒成交的單子排在同一個價格 */
export interface Queue {
  price: number
  /** 還剩多少，剛出現時是 1 上下 */
  size: number
  /** 價格要漲上來才碰得到（賣單），還是跌下來（買單） */
  isAbove: boolean
}

export interface Moment {
  bar: Bar
  /** 這一刻每一道牆的樣子；存起來，捲過去的部分才不會跟著變 */
  queues: readonly Queue[]
  /** 這一根碰到了牆：擋下來，還是吃光了 */
  event: { price: number, isBroken: boolean } | null
}

/** 碰一次，牆會被吃掉幾成 */
const BITE = 0.42
/** 剩這麼少就算吃光 */
const GONE = 0.22
const FAR = 9

/** 一根一根往前走：價格亂走，撞到牆多半彈回來，牆也被吃掉一塊；吃光了就衝過去 */
export function createBook(random: Random, walls: number) {
  const moments: Moment[] = []
  let price = 100
  let queues: Queue[] = []

  const place = (isAbove: boolean): Queue => ({
    price: price + random.range(2.2, FAR) * (isAbove ? 1 : -1), size: random.range(0.55, 1.15), isAbove,
  })
  /** 牆被吃光或離得太遠，就在別的地方排一道新的 */
  const refill = () => {
    queues = queues.filter(({ price: at, size }) => size > GONE && Math.abs(at - price) < FAR * 1.5)
    for (const isAbove of [true, false]) {
      while (queues.filter((queue) => queue.isAbove === isAbove).length < walls) queues.push(place(isAbove))
    }
  }

  const next = () => {
    refill()

    const open = price
    let close = open + random.gauss() * 1.15
    let event: Moment['event'] = null
    // 一根只會碰到最近的那一道
    const [hit] = queues
      .filter(({ price: at, isAbove }) => (isAbove ? open <= at && close >= at : open >= at && close <= at))
      .sort((a, b) => Math.abs(a.price - open) - Math.abs(b.price - open))

    if (hit) {
      hit.size -= BITE * random.range(0.6, 1.3)

      const isBroken = hit.size <= GONE

      event = { price: hit.price, isBroken }
      if (!isBroken) close = hit.price + (hit.isAbove ? -1 : 1) * random.range(0.25, 1.3)
    }

    const reach = () => Math.abs(random.gauss()) * 0.42
    const [top, bottom] = [Math.max(open, close), Math.min(open, close)]

    price = close
    moments.push({
      bar: {
        open,
        close,
        // 被擋下來的那一根，影線剛好碰到牆
        high: hit?.isAbove && !event?.isBroken ? hit.price : top + reach(),
        low: hit && !hit.isAbove && !event?.isBroken ? hit.price : bottom - reach(),
      },
      queues: queues.map((queue) => ({ ...queue })),
      event,
    })
    if (moments.length > SHOWN + 1) moments.shift()
  }

  return { moments, next }
}

/** 某個價格排了多少：每道牆是一座小山 */
export const depthAt = (queues: readonly Queue[], price: number): number =>
  queues.reduce((sum, { price: at, size }) => sum + Math.max(0, size) * Math.exp(-((price - at) ** 2) / 0.16), 0)
