import { describe, expect, it } from 'vitest'
import en from '../../messages/en.json'
import zh from '../../messages/zh-TW.json'

type Messages = { [key: string]: string | Messages }

/** 攤平成「home.title → 文字」 */
const flatten = (node: Messages, prefix = ''): Map<string, string> =>
  new Map(Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [[prefix + key, value] as const]
      : [...flatten(value, `${prefix}${key}.`)]))

const placeholders = (text: string): string[] =>
  [...new Set([...text.matchAll(/\{(\w+)[,}]/g)].map(([, name]) => name))].sort()

describe('文案', () => {
  const chinese = flatten(zh)
  const english = flatten(en)

  it('兩種語言有一樣的 key，而且沒有空字串', () => {
    expect([...english.keys()].sort()).toEqual([...chinese.keys()].sort())
    expect([...chinese, ...english].filter(([, text]) => !text.trim())).toEqual([])
  })

  it('兩種語言用到一樣的變數', () => {
    for (const [key, text] of chinese) {
      expect(placeholders(english.get(key) ?? ''), key).toEqual(placeholders(text))
    }
  })
})
