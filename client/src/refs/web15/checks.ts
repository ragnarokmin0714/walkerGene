/** 十個檢查各自的說明：左邊的式子、它在問什麼，以及最後一句。不寫數字，數字由圖自己算 */

export interface Check {
  key: string
  title: string
  about: string
  tone: string
  /** 式子裡的 _{…} 是下標、^{…} 是上標 */
  formulas: readonly [string, string, string]
  asks: readonly [string, string, string]
  verdict: string
  badge: string
}

export const CHECKS: readonly Check[] = [
  {
    key: 'wavelets', title: 'Wavelets', about: 'strip the noise', tone: '#ffc53d',
    formulas: ['W(a,b) = ∫ x(t) ψ((t − b) / a) dt', 'λ = σ √(2 ln n)', 'd = sign(d) · max(|d| − λ, 0)'],
    asks: ['how loud is the noise', 'what survives the cut', 'which cycle is strongest'],
    verdict: 'most of the wiggles are noise', badge: 'clean',
  },
  {
    key: 'lookalikes', title: 'Lookalikes', about: 'find days like today', tone: '#4dd8ea',
    formulas: ['d_{ij} = √(2m (1 − ρ_{ij}))', 'P_{i} = min_{j} d_{ij}', 'next = median(r_{j+1} … r_{j+14})'],
    asks: ['how close is the closest', 'what came next', 'do they agree'],
    verdict: 'the past is only a hint', badge: 'maybe',
  },
  {
    key: 'sieve', title: 'Signal sieve', about: 'test every signal', tone: '#ff8a3d',
    formulas: ['p_{(k)} ≤ (k / m) q', 'q = 0.05', 'keep only what beats luck'],
    asks: ['how many look good', 'how many by luck', 'how many stay'],
    verdict: 'test enough and luck will pass', badge: 'sieved',
  },
  {
    key: 'formula', title: 'Formula breeder', about: 'breed formulas', tone: '#ffc53d',
    formulas: ['fit = |ρ(f(x), r_{t+1})| − c · len', 'f_{new} = cross(f_{a}, f_{b})', 'keep the best, breed again'],
    asks: ['score while practising', 'score on new days', 'how far apart'],
    verdict: 'great in practice, weaker on new days', badge: 'overfit',
  },
  {
    key: 'leaders', title: 'Lead and lag', about: 'who moves first', tone: '#a78bfa',
    formulas: ['x_{t−τ} ⊥ y_{t} | parents(y_{t})', 'ρ(res_{x}, res_{y}) ≠ 0 ?', 'τ = 1, 2, 3 days'],
    asks: ['links before controls', 'links after controls', 'links on the same day'],
    verdict: 'nobody leads, they move together', badge: 'no leader',
  },
  {
    key: 'forecast', title: 'Forecast race', about: 'guess the price', tone: '#4dd8ea',
    formulas: ['φ(B)(1 − B)^{d} y_{t} = c + θ(B) ε_{t}', 'miss = (1/h) Σ |y_{t+h} − ŷ_{t+h}|', 'must beat ŷ_{t+h} = y_{t}'],
    asks: ['how far off each one is', 'against "no change"', 'over how many tests'],
    verdict: 'hard to beat "same as today"', badge: 'no gain',
  },
  {
    key: 'band', title: 'Honest band', about: 'how wrong can I be', tone: '#5fe8a0',
    formulas: ['s_{i} = |y_{i} − ŷ_{i}|', 'q = quantile_{0.9}(s_{1} … s_{n})', 'C = [ŷ − q, ŷ + q]'],
    asks: ['how wide is the band now', 'how often it is right', 'calmest and wildest'],
    verdict: 'says 90%, and lands close to it', badge: 'honest',
  },
  {
    key: 'crash', title: 'Crash together', about: 'joint tails', tone: '#ff5470',
    formulas: ['C(u,v) = t_{ν,ρ}(t_{ν}⁻¹(u), t_{ν}⁻¹(v))', 'λ = 2 t_{ν+1}(−√((ν+1)(1−ρ)/(1+ρ)))', 'λ_{normal} = 0'],
    asks: ['how linked on normal days', 'how fat are the tails', 'how many shared crashes'],
    verdict: 'bad days arrive together', badge: 'tail risk',
  },
  {
    key: 'split', title: 'Risk split', about: 'divide the money', tone: '#5fe8a0',
    formulas: ['d_{ij} = √(½ (1 − ρ_{ij}))', 'α = 1 − V_{1} / (V_{1} + V_{2})', 'w_{1} = α w,  w_{2} = (1 − α) w'],
    asks: ['who moves alike', 'who gets how much', 'how spread out it is'],
    verdict: 'risk flows down the tree', badge: 'safer',
  },
  {
    key: 'edge', title: 'Edge or luck', about: 'is it real', tone: '#ffc53d',
    formulas: ['r_{t} ~ StudentT(ν, μ, σ)', 'P(μ | r) ∝ P(r | μ) P(μ)', 'trade only if P(μ > 0) > 95%'],
    asks: ['edge per day', 'chance that it is real', 'do the chains agree'],
    verdict: 'not sure enough to bet on it', badge: 'don\'t trade',
  },
]
