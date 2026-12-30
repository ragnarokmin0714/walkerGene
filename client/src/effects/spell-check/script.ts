import { clamp } from '../core/math'
import type { Spell } from './types'

/** 每秒打幾個字：第一次寫很快，改的時候一個字一個字來 */
const WRITING = 42
const FIXING = 9
/** 編譯、看錯誤、開門、走進去、停一下，各幾秒 */
const COMPILE = 1.1
const READ = 2.6
const OPEN = 1.1
const ENTER = 1.9
const REST = 1.2

export interface CodeLine {
  text: string
  /** 這一行裡新打進去的是第幾個字到第幾個字 */
  fresh?: readonly [number, number]
}

/** 改過的那一行和原本的差在中間哪一段 */
function insertion(before: string, after: string): readonly [number, number] {
  let head = 0
  let tail = 0

  while (head < before.length && before[head] === after[head]) head++
  while (tail < before.length - head && before[before.length - 1 - tail] === after[after.length - 1 - tail]) tail++

  return [head, after.length - tail]
}

/** 一段咒語從寫下到開門的時間表 */
function plan({ code, fix }: Spell) {
  const total = code.join('').length
  const before = fix.isNew ? '' : code[fix.line]
  const [from, to] = insertion(before, fix.text)
  const write = total / WRITING
  const failed = write + COMPILE
  const mend = failed + READ
  const mended = mend + (to - from) / FIXING
  const passed = mended + COMPILE
  const opened = passed + OPEN

  return { total, from, to, write, failed, mend, mended, passed, opened, end: opened + ENTER + REST }
}

/** 打到第幾個字時，每一行各露出多少 */
function typed(code: readonly string[], letters: number): CodeLine[] {
  let left = letters

  return code.flatMap((text) => {
    if (left <= 0) return []

    const shown = text.slice(0, Math.ceil(left))

    left -= text.length

    return [{ text: shown }]
  })
}

/** 改到第幾個字時，程式長什麼樣子 */
function mended({ code, fix }: Spell, from: number, to: number, letters: number): CodeLine[] {
  const end = Math.min(to, from + Math.ceil(letters))
  const line: CodeLine = { text: fix.text.slice(0, end) + fix.text.slice(to), fresh: [from, end] }
  const lines: CodeLine[] = code.map((text) => ({ text }))

  lines.splice(fix.line, fix.isNew ? 0 : 1, line)

  return lines
}

export interface Moment {
  lines: readonly CodeLine[]
  /** 正在做三步裡的哪一步 */
  step: 0 | 1 | 2
  /** 編譯跑到幾成；沒有在編譯時是 null */
  compiling: number | null
  isWrong: boolean
  isRight: boolean
  /** 門開了幾成、人走了幾成 */
  open: number
  walk: number
  /** 游標在第幾行；沒有在打字時是 -1 */
  caret: number
}

/** 時間走到哪裡，畫面上就該是什麼樣子；整段是時間的函數，才能從任何一格開始畫 */
export function momentAt(spell: Spell, time: number): Moment {
  const at = plan(spell)
  const isFixing = time >= at.mend
  const lines = isFixing
    ? mended(spell, at.from, at.to, (time - at.mend) * FIXING)
    : typed(spell.code, time * WRITING)
  const isFirst = time >= at.write && time < at.failed
  const isSecond = time >= at.mended && time < at.passed
  const started = isFirst ? at.write : at.mended

  return {
    lines,
    step: time >= at.passed ? 2 : isFirst || isSecond || time >= at.failed && !isFixing ? 1 : 0,
    compiling: isFirst || isSecond ? (time - started) / COMPILE : null,
    isWrong: time >= at.failed && time < at.mended,
    isRight: time >= at.passed,
    open: clamp((time - at.passed) / OPEN),
    walk: clamp((time - at.opened) / ENTER),
    caret: time < at.write ? lines.length - 1 : isFixing && time < at.mended ? spell.fix.line : -1,
  }
}

export const lengthOf = (spell: Spell): number => plan(spell).end
