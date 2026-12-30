import { UnsupportedError } from '@/effects/core/context'
import type { EffectFactory, EffectFonts, EffectInstance } from '@/effects/core/types'

/** 單檔頁面共用的小工具：不用 React，直接把特效掛到畫布上 */

const FONTS: EffectFonts = {
  mono: '"JetBrains Mono", monospace',
  sans: 'Inter, sans-serif',
  display: 'Inter, sans-serif',
}

const still = matchMedia('(prefers-reduced-motion: reduce)')

/** 畫布第一次用到字型時不會等它載入，所以先載好 */
const fontsReady = Promise.allSettled([400, 700, 800].flatMap((weight) => [
  document.fonts.load(`${weight} 12px ${FONTS.mono}`),
  document.fonts.load(`${weight} 12px ${FONTS.sans}`),
]))

export function find<E extends Element = HTMLElement>(selector: string, root: ParentNode = document): E {
  const element = root.querySelector<E>(selector)

  if (!element) throw new Error(`頁面上沒有 ${selector}`)

  return element
}

/** 把特效掛到畫布上；瀏覽器畫不出來就換成一句說明 */
export async function mount<P extends object>(
  target: string | HTMLCanvasElement, create: EffectFactory<P>, params: P,
): Promise<EffectInstance<P> | null> {
  const canvas = typeof target === 'string' ? find<HTMLCanvasElement>(target) : target

  await fontsReady

  try {
    const instance = create(canvas, params, { fonts: FONTS, motion: !still.matches })

    still.addEventListener('change', () => instance.setMotion(!still.matches))

    return instance
  } catch (error) {
    if (!(error instanceof UnsupportedError)) throw error

    const note = document.createElement('p')

    note.className = 'unsupported'
    note.textContent = 'This browser cannot draw this one.'
    canvas.replaceWith(note)

    return null
  }
}

/** 每隔一段時間做一次；關閉動態效果或切到別的分頁時停下來 */
export function every(ms: number, run: () => void): void {
  setInterval(() => {
    if (!still.matches && !document.hidden) run()
  }, ms)
}

export function setText(selector: string, text: string, root?: ParentNode): void {
  find(selector, root).textContent = text
}

/** 建立一個元素；內容一律當成文字，不解讀成 HTML */
export function make(tag: string, className = '', text = ''): HTMLElement {
  const element = document.createElement(tag)

  if (className) element.className = className
  element.textContent = text

  return element
}

/** 跑馬燈：同樣的內容放兩份，走完一份剛好接上 */
export function marquee(selector: string, items: readonly { text: string, tone?: string }[]): void {
  const track = find(selector)

  track.replaceChildren(...[false, true].map((isCopy) => {
    const run = make('span', 'run')

    run.ariaHidden = String(isCopy)
    run.append(...items.map(({ text, tone }) => make('span', tone, text)))

    return run
  }))
}

/** 帶正負號與千分位的數字 */
export const signed = (value: number, digits = 2): string =>
  `${value < 0 ? '−' : '+'}${Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`

export const plain = (value: number, digits = 2): string =>
  value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })
