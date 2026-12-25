import { distance, spin, tilt } from './space'
import type { Vec3 } from '../core/earth'
import type { Random } from '../core/random'

/** 目標轉到這個深度以下就看不清楚，換下一個 */
const HORIZON = 0.2
/** 換一顆衛星接手之前，新的那顆要近這麼多，才不會來回跳 */
const MARGIN = 0.25

export interface Track {
  /** 沒有轉動時的座標，用來算經緯度 */
  home: Vec3
  target: Vec3
  /** 負責鎖定的是第幾顆衛星 */
  keeper: number
  /** 鎖定這個目標之後過了幾秒 */
  age: number
}

/** 目標跟著地球轉，離它最近的衛星負責盯著；目標快轉到背面時換一個 */
export function createTracker(random: Random, land: readonly Vec3[]) {
  let home = land[0]
  let age = Infinity
  let keeper = 0

  const pick = (turned: number) => {
    // 從左半邊挑，才有時間看它慢慢轉過去
    for (let tries = 0; tries < 60; tries++) {
      const point = random.pick(land)
      const [x, , z] = tilt(spin(point, turned))

      if (z > 0.45 && x < 0.15) return point
    }

    return random.pick(land)
  }

  return (turned: number, satellites: readonly Vec3[], dt: number): Track => {
    let target = tilt(spin(home, turned))

    age += dt
    if (age === Infinity || target[2] < HORIZON) {
      home = pick(turned)
      target = tilt(spin(home, turned))
      age = 0
    }

    const gaps = satellites.map((satellite) => distance(satellite, target))
    const nearest = gaps.indexOf(Math.min(...gaps))

    if (gaps[nearest] < gaps[keeper] - MARGIN || age === 0) keeper = nearest

    return { home, target, keeper, age }
  }
}
