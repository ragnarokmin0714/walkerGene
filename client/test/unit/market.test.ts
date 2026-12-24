import { describe, expect, it } from 'vitest'
import { indicatorsOf } from '@/effects/candles/indicators'
import { createMarket } from '@/effects/candles/market'

const candle = (close: number, volume = 1) => ({ open: close, close, high: close, low: close, volume })

describe('模擬行情', () => {
  it('同一個種子走出同一段行情，換種子就不一樣', () => {
    const [a, b, c] = [3, 3, 4].map((seed) => createMarket({ seed, count: 40 }))

    for (const market of [a, b, c]) market.advance(1.7)
    expect(a.candles).toEqual(b.candles)
    expect(a.candles).not.toEqual(c.candles)
  })

  it('跳動很久之後，每根蠟燭仍然合理，數量不變', () => {
    const market = createMarket({ seed: 9, count: 72 })

    for (let i = 0; i < 6000; i++) market.advance(1 / 60)
    expect(market.candles).toHaveLength(72)
    for (const { open, close, high, low, volume } of market.candles) {
      expect(high).toBeGreaterThanOrEqual(Math.max(open, close))
      expect(low).toBeLessThanOrEqual(Math.min(open, close))
      expect(high / low).toBeLessThan(1.04)
      expect(volume).toBeGreaterThan(0)
    }
  })

  it('給了資料就從那份資料開始，而且不改到原本的陣列', () => {
    const data = [candle(10), candle(12)]
    const market = createMarket({ seed: 1, count: 2, data })

    expect(market.candles).toEqual(data)
    market.advance(3)
    expect(data).toEqual([candle(10), candle(12)])
  })
})

describe('指標', () => {
  it('價格不動時，均線、通道與加權均價都等於那個價格', () => {
    const { fast, slow, bands, weighted } = indicatorsOf(Array.from({ length: 30 }, () => candle(50)))

    expect(new Set([...fast, ...slow, ...bands.flatMap(({ upper, lower }) => [upper, lower])])).toEqual(new Set([50]))
    expect(weighted).toBe(50)
  })

  it('成交量大的那根，對加權均價影響比較大', () => {
    expect(indicatorsOf([candle(10, 1), candle(20, 3)]).weighted).toBe(17.5)
  })
})
