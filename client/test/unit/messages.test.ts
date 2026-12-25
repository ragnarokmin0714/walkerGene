import { describe, expect, it } from 'vitest'
import en from '../../messages/en.json'
import exhibitsEn from '../../messages/exhibits/en.json'
import exhibitsJa from '../../messages/exhibits/ja.json'
import exhibitsZh from '../../messages/exhibits/zh-TW.json'
import ja from '../../messages/ja.json'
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

const chinese = flatten({ ...zh, exhibits: exhibitsZh })

describe.each([
  ['英文', flatten({ ...en, exhibits: exhibitsEn })],
  ['日文', flatten({ ...ja, exhibits: exhibitsJa })],
])('%s文案', (_, translated) => {
  it('和中文有一樣的 key，而且沒有空字串', () => {
    expect([...translated.keys()].sort()).toEqual([...chinese.keys()].sort())
    expect([...chinese, ...translated].filter(([, text]) => !text.trim())).toEqual([])
  })

  it('和中文用到一樣的變數', () => {
    for (const [key, text] of chinese) {
      expect(placeholders(translated.get(key) ?? ''), key).toEqual(placeholders(text))
    }
  })
})
