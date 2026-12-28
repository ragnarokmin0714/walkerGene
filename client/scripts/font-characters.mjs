import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { AGENTS } from '../src/content/chaser.ts'
import { EARLY_WORKS } from '../src/content/early.ts'
import { WORKS } from '../src/content/works/index.ts'

const ROOT = path.resolve(import.meta.dirname, '..')

/** 需要漢字子集的語言；英文用指標字 */
export const FONT_LOCALES = ['zh-TW', 'ja']

/** 這些 key 的文字會用標題字型顯示 */
const HEADLINE_KEY = /^(name|title|\w+Title|works|early|data|lab|choose|try|details)$/
/** 日期與大數字的單位由瀏覽器產生，不會出現在文案裡 */
const UNITS = { 'zh-TW': '年月日萬億', ja: '年月日万億' }
/** 標點、假名、漢字、全形符號 */
const CJK = /[\u2014-\u2026\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef]/g

/** 諜報螢幕與團隊看板的字；這三種外觀的標題用系統字型 */
const LOOK_ONLY = 'console'

/** 走訪整份文案，挑出 key 符合的字串 */
function pick(node, wanted, key = '') {
  if (typeof node === 'string') return wanted.test(key) ? [node] : []

  return Object.entries(node).flatMap(([name, value]) => pick(value, wanted, name))
}

/** 展品的名稱是標題；說明和圖上的字用內文字型 */
const exhibitNames = ({ exhibits }) => Object.values(exhibits).map(({ name }) => name)

/** 每一組子集：CSS 裡的字型名稱、字重，以及哪些文字會用到它 */
export const FONT_SETS = {
  headline: {
    family: 'Headline',
    weight: 900,
    texts: ({ exhibits, ...messages }, locale) => [
      UNITS[locale],
      ...pick({ ...messages, [LOOK_ONLY]: {} }, HEADLINE_KEY),
      ...exhibitNames({ exhibits }),
      ...WORKS.map((work) => work.name),
      ...EARLY_WORKS.map((work) => work.title[locale]),
    ],
  },
  chaser: {
    family: 'Chaser',
    weight: 400,
    texts: ({ chaser }, locale) => [...pick(chaser, /./), ...AGENTS.map(({ duty }) => duty[locale])],
  },
  chaserMenu: {
    family: 'Chaser',
    weight: 700,
    texts: ({ chaser: { nav, coupon, closed, emptyCart, checkout, door } }) =>
      [...pick({ nav, coupon }, /./), closed, emptyCart, checkout, door.title],
  },
}

/** 某一組子集在某種語言要收的字，去重複並排序 */
export async function fontCharacters(name, locale) {
  const [messages, exhibits] = await Promise.all([`${locale}.json`, `exhibits/${locale}.json`]
    .map(async (file) => JSON.parse(await readFile(path.join(ROOT, 'messages', file), 'utf8'))))
  const text = FONT_SETS[name].texts({ ...messages, exhibits }, locale).join('')

  return [...new Set(text.match(CJK) ?? [])].sort().join('')
}
