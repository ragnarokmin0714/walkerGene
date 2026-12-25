import path from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import { SPECIMENS } from '@/components/lab/specimens'
import { usageOf } from '@/lib/usage'
import texts from '../../messages/exhibits/zh-TW.json'

const ROOT = path.resolve(import.meta.dirname, '../..')

/** 每件展品在預設設定下的程式碼，寫成一個虛擬的元件檔 */
const SAMPLES = new Map(SPECIMENS.map(({ id, seed, sliders, usage }) => {
  const values = Object.fromEntries(sliders.map(({ key, initial }) => [key, initial]))
  const [importLine, element] = usage({ seed, values }, texts[id].text, texts).split('\n\n')

  return [path.join(ROOT, `src/usage-${id}.tsx`), `${importLine}\nexport const sample = (\n${element}\n)\n`]
}))

/** 用專案自己的 tsconfig 檢查這些虛擬檔案，回傳錯誤訊息 */
function typeErrors(files: Map<string, string>): string[] {
  const { config } = ts.readConfigFile(path.join(ROOT, 'tsconfig.json'), ts.sys.readFile)
  const { options } = ts.parseJsonConfigFileContent({ ...config, files: [], include: [] }, ts.sys, ROOT, { incremental: false })
  const host = ts.createCompilerHost(options)
  const { fileExists, readFile, getSourceFile } = host

  host.fileExists = (name) => files.has(name) || fileExists(name)
  host.readFile = (name) => files.get(name) ?? readFile(name)
  host.getSourceFile = (name, target, ...rest) => {
    const text = files.get(name)

    return text === undefined ? getSourceFile(name, target, ...rest) : ts.createSourceFile(name, text, target)
  }

  const program = ts.createProgram([...files.keys()], options, host)

  return [...files.keys()].flatMap((name) =>
    ts.getPreEmitDiagnostics(program, program.getSourceFile(name))
      .map(({ messageText }) => `${path.basename(name)}: ${ts.flattenDiagnosticMessageText(messageText, '\n')}`))
}

describe('展品的程式碼', () => {
  it('貼進專案就能通過型別檢查', () => {
    expect(typeErrors(SAMPLES)).toEqual([])
  }, 60_000)

  it('寫不出來的值略過，太長的拆成多行', () => {
    const code = usageOf('orbit-globe', {
      seed: undefined,
      speed: 0.30000000000000004,
      format: String,
      name: 'it\'s',
      hubs: Array.from({ length: 4 }, (_, i) => ({ id: String(i), label: '節點' })),
    }, '說明')

    expect(code).toBe([
      'import { OrbitGlobe } from \'@/effects/orbit-globe\'',
      '',
      '<OrbitGlobe',
      '  label={\'說明\'}',
      '  params={{',
      '    speed: 0.3,',
      '    name: \'it\\\'s\',',
      '    hubs: [',
      '      { id: \'0\', label: \'節點\' },',
      '      { id: \'1\', label: \'節點\' },',
      '      { id: \'2\', label: \'節點\' },',
      '      { id: \'3\', label: \'節點\' },',
      '    ],',
      '  }}',
      '/>',
    ].join('\n'))
  })
})
