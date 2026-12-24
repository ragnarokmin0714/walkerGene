import { readFile } from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
/** 這些 key 的文字會用標題字型顯示 */
const HEADLINE_KEY = /^(name|title|\w+Title|works|early|data|lab|choose|agent|market|customize|gallery|collection|seal|try|details)$/
/** 日期與大數字的單位由瀏覽器產生，不會出現在文案裡 */
const UNITS = '年月日萬億'
const CJK = /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/g

/** 走訪整份文案，挑出標題用的字串 */
function headlines(node, key = '') {
  if (typeof node === 'string') return HEADLINE_KEY.test(key) ? [node] : []

  return Object.entries(node).flatMap(([name, value]) => headlines(value, name))
}

/** 所有標題用到的中文字，去重複並排序 */
export async function headlineCharacters() {
  const messages = JSON.parse(await readFile(path.join(ROOT, 'messages/zh-TW.json'), 'utf8'))
  const { WORKS } = await import('../src/content/works.ts')
  const { EARLY_WORKS } = await import('../src/content/early.ts')
  const text = [
    UNITS,
    ...headlines(messages),
    ...WORKS.map((work) => work.name),
    ...EARLY_WORKS.map((work) => work.title['zh-TW']),
  ].join('')

  return [...new Set(text.match(CJK) ?? [])].sort().join('')
}
