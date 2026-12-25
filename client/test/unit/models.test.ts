import { describe, expect, it } from 'vitest'
import { createBandit } from '@/effects/bandit-lanes/model'
import { createPlans } from '@/effects/capital-tree/model'
import { eigen, factor, solveLower, solveUpper, square } from '@/effects/core/linear'
import { createRandom } from '@/effects/core/random'
import { chanceToBuy, CRITICAL, magnetisation } from '@/effects/crowd-lattice/model'
import { sceneAt } from '@/effects/house-build/flight'
import { feetInches } from '@/effects/house-build/walls'
import { period } from '@/effects/satellite-shell/orbits'
import { jointBell, jointTail, student, tailLink } from '@/effects/tail-cloud/student'

const total = (values: ArrayLike<number>): number => Array.from(values).reduce((sum, value) => sum + value, 0)

/** 對稱而且可以分解的矩陣：亂數矩陣乘上自己的轉置，對角線再加大一點 */
function sampleMatrix(n: number): number[][] {
  const random = createRandom(4)
  const seed = square(n, random.gauss)

  return square(n, (i, j) => total(seed[i].map((value, k) => value * seed[j][k])) + (i === j ? 1 : 0))
}

describe('線性代數', () => {
  const matrix = sampleMatrix(8)

  it('分解之後解出來的 x，乘回去就是原來的 b', () => {
    const b = [3, -1, 4, 1, -5, 9, 2, -6]
    const lower = factor(matrix)
    const x = solveUpper(lower, solveLower(lower, b))

    matrix.forEach((row, i) => expect(total(row.map((value, k) => value * x[k]))).toBeCloseTo(b[i], 8))
  })

  it('特徵值的總和等於對角線的總和，特徵向量只會被放大', () => {
    const { values, vectors } = eigen(matrix)

    expect(total(values)).toBeCloseTo(total(matrix.map((row, i) => row[i])), 6)

    values.forEach((value, k) => {
      matrix.forEach((row, i) => {
        expect(total(row.map((cell, j) => cell * vectors[k][j]))).toBeCloseTo(value * vectors[k][i], 6)
      })
    })
  })
})

describe('統計模型', () => {
  it('t 分布的臨界值和教科書的表一樣', () => {
    expect(student(2).quantile(0.975)).toBeCloseTo(4.303, 2)
    expect(student(5).quantile(0.95)).toBeCloseTo(2.015, 2)
    expect(student(10).quantile(0.5)).toBeCloseTo(0, 6)
  })

  it('兩邊無關時，一起掉進最差 5% 的機會是 5% 的平方；尾巴厚就會變多', () => {
    expect(jointBell(0.05, 0)).toBeCloseTo(0.05 ** 2, 4)
    expect(jointTail(0.05, 0, 3)).toBeGreaterThan(0.05 ** 2 * 1.5)
    expect(jointTail(0.05, 0.5, 3)).toBeGreaterThan(jointBell(0.05, 0.5))
    expect(tailLink(2, 0.5)).toBeCloseTo(0.391, 2)
  })

  it('人群在臨界點以下才會偏向一邊；鄰居一半一半時，買賣機會相等', () => {
    expect(CRITICAL).toBeCloseTo(2.269, 3)
    expect(magnetisation(CRITICAL * 1.01)).toBe(0)
    expect(magnetisation(CRITICAL * 0.8)).toBeGreaterThan(0.9)
    expect(chanceToBuy(2, 2)).toBeCloseTo(0.5)
    expect(chanceToBuy(4, 2)).toBeCloseTo(1 - chanceToBuy(0, 2))
  })

  it('邊試邊學：最好走的那條選得最多，繞的路比隨便選少', () => {
    const { model: { shares, regrets: [careless, , learning] } } = createBandit(createRandom(11), [0.3, 0.8, 0.5])

    expect(shares.indexOf(Math.max(...shares))).toBe(1)
    expect(total(shares)).toBeCloseTo(1)
    expect(learning).toBeLessThan(careless / 2)
  })

  it('分錢樹：每一項都分得到，加起來剛好分完', () => {
    const { shares, groupShares, spread } = createPlans(createRandom(11)).model.plan

    expect(Math.min(...shares)).toBeGreaterThan(0)
    expect(total(shares)).toBeCloseTo(1)
    expect(total(groupShares)).toBeCloseTo(1)
    expect(spread).toBeGreaterThan(1)
    expect(spread).toBeLessThanOrEqual(shares.length)
  })
})

describe('衛星與房子', () => {
  it('繞一圈的時間和真實的衛星差不多', () => {
    // 太空站約 93 分鐘，導航衛星約 11 小時 58 分
    expect(period(420) / 60).toBeCloseTo(92.8, 0)
    expect(period(20180) / 3600).toBeCloseTo(11.97, 1)
  })

  it('尺寸寫成英尺英寸，進位不會出現十二英寸', () => {
    expect([10.5, 3, 11.999, 19.594, -1.25].map(feetInches)).toEqual(['10\'-6"', '3\'-0"', '12\'-0"', '19\'-7 1/8"', '-1\'-3"'])
  })

  it('房子蓋到最後，每一塊都在原位，四片立面都貼好了', () => {
    const { solids, flying } = sceneAt(29.5)

    expect(solids.length).toBeGreaterThan(3)
    expect(solids.filter(({ lift }) => lift !== 0)).toEqual([])
    expect(flying).toEqual([])
  })
})
