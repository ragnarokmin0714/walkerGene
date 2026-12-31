import { clamp, wave } from '../core/math'
import type { Random } from '../core/random'

export const COLUMNS = 60
export const ROWS = 11
export const PEOPLE = COLUMNS * ROWS
/** 一個話題談幾輪，一輪走幾步 */
export const ROUNDS = 40
export const STEPS = 5

/** 一次往鄰居的平均靠近幾成；自己每一步也會有一點搖擺 */
const [PULL, SWAY] = [0.34, 0.035]
/** 消息隔幾步來一則、一步往外傳幾格、最遠傳到哪裡、碰到的人被推多少 */
const NEWS = { every: 27, pace: 0.9, reach: 24, push: 1.15 }
/** 講話很大聲的人：聽得到他的範圍、多久換一個地方 */
const VOICE = { count: 5, reach: 4.2, stay: 60 }

export interface Voice {
  x: number
  y: number
  opinion: number
}

export interface News {
  x: number
  y: number
  /** 傳到幾格遠了 */
  radius: number
  isGood: boolean
  /** 這是第幾則，用來挑句子 */
  order: number
}

/** 看好的人有幾成 */
export const bullsOf = (people: Float32Array): number => people.reduce((count, opinion) => count + Number(opinion > 0), 0) / people.length

/**
 * 有限信任模型：每個人有一個 -1（很不看好）到 1（很看好）的意見，
 * 只聽得進和自己差不多的人；差太多的，講再多也沒用。
 */
export function createBelief(random: Random, reach: number) {
  const people = new Float32Array(PEOPLE)
  const voices: Voice[] = []
  let news: News | null = null
  let [steps, told] = [0, 0]

  const spot = () => ({ x: random.range(3, COLUMNS - 3), y: random.range(1, ROWS - 1) })

  /** 換一個話題：附近的人一開始想法就差不多 */
  const restart = () => {
    const [seed, tilt] = [random.range(0, 40), random.range(-0.35, 0.35)]

    for (let i = 0; i < PEOPLE; i++) {
      people[i] = clamp(wave(i % COLUMNS * 0.11, seed) * 0.8 + tilt + random.gauss() * 0.3, -1, 1)
    }

    voices.length = 0
    for (let i = 0; i < VOICE.count; i++) voices.push({ ...spot(), opinion: i % 2 ? 0.85 : -0.85 })
    news = null
  }

  const listen = (before: Float32Array, i: number): number => {
    const [x, y, mine] = [i % COLUMNS, Math.floor(i / COLUMNS), before[i]]
    let [sum, heard] = [0, 0]
    const hear = (opinion: number, weight = 1) => {
      if (Math.abs(opinion - mine) > reach) return

      sum += opinion * weight
      heard += weight
    }

    if (x > 0) hear(before[i - 1])
    if (x < COLUMNS - 1) hear(before[i + 1])
    if (y > 0) hear(before[i - COLUMNS])
    if (y < ROWS - 1) hear(before[i + COLUMNS])
    for (const voice of voices) if (Math.hypot(voice.x - x, voice.y - y) < VOICE.reach) hear(voice.opinion, 2)

    return heard ? mine + (sum / heard - mine) * PULL : mine
  }

  /** 消息往外傳，剛好傳到的那一圈人被推一把；愈遠愈沒力 */
  const spread = ({ x, y, radius, isGood }: News) => {
    for (let i = 0; i < PEOPLE; i++) {
      const away = Math.hypot(i % COLUMNS - x, Math.floor(i / COLUMNS) - y)

      if (away > radius || away <= radius - NEWS.pace) continue

      people[i] = clamp(people[i] + (isGood ? 1 : -1) * NEWS.push * (1 - away / NEWS.reach / 1.4), -1, 1)
    }
  }

  const next = () => {
    const before = people.slice()

    steps++
    for (let i = 0; i < PEOPLE; i++) people[i] = clamp(listen(before, i) + random.gauss() * SWAY, -1, 1)
    if (steps % VOICE.stay === 0) Object.assign(random.pick(voices), spot())
    // 愈一面倒，另一邊的消息就愈有人講
    if (steps % NEWS.every === 0) news = { ...spot(), radius: 0, isGood: random.next() > bullsOf(people) * 0.8 + 0.1, order: told++ }
    if (!news) return

    news.radius += NEWS.pace
    spread(news)
    if (news.radius > NEWS.reach) news = null
  }

  restart()

  return { people, voices, news: () => news, next, restart }
}

/** 意見從最不看好到最看好切成幾格，每格有幾個人 */
export function countBeliefs(people: Float32Array, bins: number): number[] {
  const counts = Array.from({ length: bins }, () => 0)

  for (const opinion of people) counts[Math.min(bins - 1, Math.floor((opinion + 1) / 2 * bins))]++

  return counts
}
