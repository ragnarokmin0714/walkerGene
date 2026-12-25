/** 超過這個長度就拆成一項一行 */
const LINE_WIDTH = 72

const quote = (text: string): string => `'${text.replaceAll('\\', '\\\\').replaceAll('\'', '\\\'')}'`

/** 把值寫成 TypeScript 的字面值；函式和沒給的項目寫不出來，回傳 null */
function literal(value: unknown, indent: string): string | null {
  if (typeof value === 'string') return quote(value)
  if (typeof value === 'number') return String(Number(value.toFixed(4)))
  if (typeof value === 'boolean') return String(value)
  if (typeof value !== 'object' || value === null) return null

  const isList = Array.isArray(value)
  const [open, close] = isList ? ['[', ']'] : ['{ ', ' }']
  const items = Object.entries(value).flatMap(([key, item]) => {
    const written = literal(item, `${indent}  `)

    if (written === null) return []

    return isList ? written : `${key}: ${written}`
  })
  const oneLine = `${open}${items.join(', ')}${close}`

  if (!items.length) return isList ? '[]' : '{}'
  if (oneLine.length <= LINE_WIDTH && !oneLine.includes('\n')) return oneLine

  const lines = items.map((item) => `${indent}  ${item},`)

  return [open.trim(), ...lines, `${indent}${close.trim()}`].join('\n')
}

/** orbit-globe → OrbitGlobe；每個特效的資料夾與元件都照這個規則命名 */
const componentName = (folder: string): string =>
  folder.replace(/(^|-)([a-z])/g, (_match, _dash, letter: string) => letter.toUpperCase())

/** 使用一個特效的程式碼，可以直接貼進頁面 */
export function usageOf(folder: string, params: object, label: string): string {
  const name = componentName(folder)

  return [
    `import { ${name} } from '@/effects/${folder}'`,
    '',
    `<${name}`,
    `  label={${quote(label)}}`,
    `  params={${literal(params, '  ')}}`,
    '/>',
  ].join('\n')
}
