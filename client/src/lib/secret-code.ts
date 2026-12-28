/** 上上下下左右左右 B A */
export const SECRET_CODE = [
  'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a',
] as const

/** 記住最近按過的幾個鍵；大寫鎖定時的 B 和 A 也算 */
export const remember = (keys: readonly string[], key: string): readonly string[] =>
  [...keys, key.length === 1 ? key.toLowerCase() : key].slice(-SECRET_CODE.length)

export const isSecret = (keys: readonly string[]): boolean =>
  keys.length === SECRET_CODE.length && keys.every((key, i) => key === SECRET_CODE[i])
