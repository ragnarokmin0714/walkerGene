import { describe, expect, it } from 'vitest'
import { isSecret, remember, SECRET_CODE } from '@/lib/secret-code'

describe('Chaser 的密碼', () => {
  const type = (keys: readonly string[]) => keys.reduce<readonly string[]>(remember, [])

  it('按對才算，前面多按幾個沒關係，大寫鎖定也可以', () => {
    expect(isSecret(type(SECRET_CODE))).toBe(true)
    expect(isSecret(type(['x', 'ArrowUp', ...SECRET_CODE]))).toBe(true)
    expect(isSecret(type(SECRET_CODE.map((key) => (key.length === 1 ? key.toUpperCase() : key))))).toBe(true)
    expect(isSecret(type(SECRET_CODE.slice(1)))).toBe(false)
    expect(isSecret(type([...SECRET_CODE, 'x']))).toBe(false)
  })
})
