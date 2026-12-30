import { mix, smooth, TAU } from '../core/math'
import { createPaperPen, PAPER } from '../core/paper'
import { translucent, type Pen } from '../core/pen'
import { defineSketch } from '../core/sketch'
import { WALKER } from '../core/sprites'
import { lengthOf, momentAt, type CodeLine, type Moment } from './script'
import type { Spell, SpellCheckParams } from './types'

const DESIGN = [360, 420] as const
const [WIDTH] = DESIGN
/** 石牆、程式、編譯器說的話、三個步驟，各在哪裡 */
const WALL = { y: 0, height: 142 }
const CODE = { y: 154, height: 150, line: 18, size: 11 }
const TALK = { y: 314, height: 58 }
const STEPS = { y: 384, height: 28 }
const DOOR = { x: 214, width: 74, height: 112 }
const BRICK = { width: 30, height: 14 }
/** 程式的顏色，照順序比對 */
const TOKENS: readonly (readonly [RegExp, string])[] = [
  [/^"[^"]*"/, PAPER.green],
  [/^(?:fn|let|mut)\b/, PAPER.magenta],
  [/^(?:u32|str)\b/, PAPER.blue],
  [/^\d+/, PAPER.wine],
  [/^\w+/, PAPER.ink],
  [/^\W/, '#5f5b49'],
]

/** 砌得整整齊齊的石牆，隔一排錯開半塊 */
function drawBricks({ ctx }: Pen) {
  ctx.beginPath()

  for (let row = 0, y = WALL.y; y <= WALL.height; row++, y += BRICK.height) {
    ctx.moveTo(0, y)
    ctx.lineTo(WIDTH, y)
    for (let x = row % 2 * BRICK.width / 2; x < WIDTH; x += BRICK.width) {
      ctx.moveTo(x, y)
      ctx.lineTo(x, y + BRICK.height)
    }
  }

  ctx.strokeStyle = 'rgba(74,68,40,.16)'
  ctx.lineWidth = 1
  ctx.stroke()
}

/** 拱門的輪廓 */
function archway({ ctx }: Pen, inset = 0) {
  const { x, width, height } = DOOR
  const [left, right, bottom] = [x + inset, x + width - inset, WALL.height]
  const radius = (right - left) / 2

  ctx.beginPath()
  ctx.moveTo(left, bottom)
  ctx.lineTo(left, bottom - height + radius + inset)
  ctx.arc((left + right) / 2, bottom - height + radius + inset, radius, Math.PI, TAU)
  ctx.lineTo(right, bottom)
  ctx.closePath()
}

/** 門後面的光，和往兩邊收進去的兩扇門 */
function drawDoor(pen: Pen, open: number) {
  const { ctx } = pen
  const { x, width, height } = DOOR
  const top = WALL.height - height

  pen.glow(x + width / 2, WALL.height - 40, 130, '#ffd257', open * 0.75)
  archway(pen, -6)
  ctx.fillStyle = PAPER.card
  ctx.strokeStyle = PAPER.ink
  ctx.lineWidth = 1.4
  ctx.fill()
  ctx.stroke()

  ctx.save()
  archway(pen)
  ctx.clip()
  pen.rect(x, top, width, height, open > 0 ? '#ffe9a3' : PAPER.brown)

  for (const side of [-1, 1]) {
    const slide = side * smooth(open) * (width / 2 - 5)
    const left = side < 0 ? x + slide : x + width / 2 + slide

    pen.rect(left, top, width / 2, height, PAPER.wine)
    for (let i = 1; i < 4; i++) pen.line([left + i * width / 8, top], [left + i * width / 8, WALL.height], 'rgba(255,255,255,.14)')
    pen.rect(left, top + 44, width / 2, 5, PAPER.brown)
    pen.rect(left, top + 88, width / 2, 5, PAPER.brown)
    pen.disc(side < 0 ? left + width / 2 - 6 : left + 6, top + 68, 2.6, '#ffd257')
  }

  ctx.restore()
  archway(pen)
  ctx.stroke()
}

/** 在門外等著的人；門開了就走進去 */
function drawWalker(pen: Pen, { walk, open }: Moment, time: number) {
  const pixel = 2.4
  const isMoving = walk > 0 && walk < 1
  const sprite = WALKER[isMoving ? Math.floor(time * 6) % 2 : 1]
  const x = mix(96, DOOR.x + DOOR.width / 2 - sprite[0].length * pixel / 2, walk)
  const y = WALL.height - sprite.length * pixel

  pen.ctx.globalAlpha = 1 - Math.max(0, walk - 0.8) * 5
  sprite.forEach((row, j) => [...row].forEach((cell, i) => {
    if (cell === '#') pen.rect(x + i * pixel, y + j * pixel, pixel + 0.2, pixel + 0.2, open > 0 ? PAPER.magenta : PAPER.ink)
  }))
  pen.ctx.globalAlpha = 1
}

function drawLine(pen: Pen, { text, fresh }: CodeLine, y: number, letter: number) {
  const left = 34

  if (fresh && fresh[1] > fresh[0]) {
    pen.rect(left + fresh[0] * letter - 1, y - 12, (fresh[1] - fresh[0]) * letter + 2, 16, translucent(PAPER.mint, 0.35))
  }

  for (let at = 0; at < text.length;) {
    const rest = text.slice(at)
    const [match, color] = TOKENS.map(([pattern, paint]) => [pattern.exec(rest)?.[0] ?? '', paint] as const)
      .find(([found]) => found) ?? [rest, PAPER.ink]

    if (match.trim()) pen.text(match, left + at * letter, y, { size: CODE.size, color, weight: color === PAPER.magenta ? 800 : 500 })
    at += match.length
  }
}

/** 出錯的那一行底下的波浪線 */
function drawSquiggle(pen: Pen, text: string, y: number, letter: number) {
  const start = text.length - text.trimStart().length
  const [from, to] = [34 + start * letter, 34 + text.length * letter]

  pen.poly(Array.from({ length: Math.ceil((to - from) / 3) + 1 }, (_, i) => [from + i * 3, y + (i % 2 ? 6 : 3.5)] as const), '#d62b40', 1.2)
}

function drawCode(pen: Pen, spell: Spell, moment: Moment, { file = '', time, letter }: { file?: string, time: number, letter: number }) {
  const { lines, caret, isWrong, isRight } = moment
  const top = CODE.y + 42
  const edge = isWrong ? PAPER.wine : isRight ? PAPER.green : 'rgba(74,68,40,.3)'
  // 改到一半時多出一行，斷掉的那一行會往下移
  const broken = spell.error.line + Number(Boolean(spell.fix.isNew) && lines.length > spell.code.length)

  pen.box([0.5, CODE.y, WIDTH - 1, CODE.height], { fill: PAPER.sheet, stroke: edge, lineWidth: isWrong || isRight ? 1.6 : 1 })
  pen.line([0, CODE.y + 22], [WIDTH, CODE.y + 22], 'rgba(74,68,40,.2)')
  pen.text(file, 10, CODE.y + 15, { size: 10, color: PAPER.green, weight: 700 })

  lines.forEach((line, i) => {
    const y = top + i * CODE.line

    if (isWrong && i === broken) pen.rect(1, y - 12.5, WIDTH - 2, CODE.line - 1, translucent(PAPER.wine, 0.1))
    pen.text(String(i + 1), 22, y, { size: 9.5, color: i === caret ? PAPER.ink : PAPER.faint, align: 'right' })
    drawLine(pen, line, y, letter)
    if (isWrong && i === broken) drawSquiggle(pen, line.text, y, letter)
  })
  if (caret < 0 || time % 0.9 > 0.55) return

  const { text = '', fresh } = lines[caret] ?? {}

  pen.rect(34 + (fresh?.[1] ?? text.length) * letter + 0.5, top + caret * CODE.line - 11, 6, 14, PAPER.ink)
}

/** 編譯器說的話：跑到哪裡、哪裡斷了，或是過了 */
function drawTalk(pen: Pen, { error }: Spell, { compiling, isWrong, isRight }: Moment, passed = '') {
  const color = isRight ? PAPER.green : isWrong ? PAPER.wine : PAPER.dim

  pen.box([0.5, TALK.y, WIDTH - 1, TALK.height], { fill: isRight || isWrong ? translucent(color, 0.1) : '#ebe6cb', stroke: translucent(color, 0.55) })
  if (compiling !== null) {
    pen.text('cargo check', 12, TALK.y + 22, { size: 10.5, weight: 700 })
    pen.box([12, TALK.y + 34, WIDTH - 24, 7], { fill: PAPER.card, radius: 1 })
    pen.box([12, TALK.y + 34, (WIDTH - 24) * compiling, 7], { fill: PAPER.blue, radius: 1 })
  } else if (isWrong) {
    pen.text(`error[${error.code}]`, 12, TALK.y + 22, { size: 10.5, color, weight: 800 })
    pen.text(error.text, 12, TALK.y + 42, { size: 10 })
  } else if (isRight) {
    pen.poly([[14, TALK.y + 29], [20, TALK.y + 36], [31, TALK.y + 21]], color, 3)
    pen.text(passed, 44, TALK.y + 33, { size: 12, color, weight: 800 })
  } else {
    pen.text('$ _', 12, TALK.y + 33, { size: 10.5, color })
  }
}

/** 最下面的三格：做到哪一步 */
function drawSteps(pen: Pen, step: number, names: readonly string[]) {
  const wide = (WIDTH - 12) / 3
  const colors = [PAPER.magenta, PAPER.blue, PAPER.green]

  names.forEach((name, i) => {
    const x = i * (wide + 6)
    const isOn = i === step

    pen.box([x + 0.5, STEPS.y, wide - 1, STEPS.height], { fill: isOn ? colors[i] : PAPER.card, stroke: isOn ? colors[i] : 'rgba(74,68,40,.25)' })
    pen.text(name, x + wide / 2, STEPS.y + 18.5, { size: 11, color: isOn ? '#fff' : '#5f5b49', align: 'center', weight: isOn ? 800 : 600 })
  })
}

export default defineSketch<SpellCheckParams>(({ ctx, env, params }) => {
  const pen = createPaperPen(ctx, env.fonts)
  let time = 0
  let clock = 0
  let index = 0

  ctx.font = `500 ${CODE.size}px ${env.fonts.mono}`

  const letter = ctx.measureText('0').width

  return {
    design: DESIGN,
    // 停用動態時停在編譯不過、看得到錯誤的那一刻
    settle: 5,
    frame: (_, dt) => {
      const { spells, labels: { file, steps = [], passed } = {}, speed = 1 } = params()
      const spell = spells[index % spells.length]

      time += dt
      clock += dt * speed
      if (clock > lengthOf(spell)) {
        clock = 0
        index++
      }

      const moment = momentAt(spells[index % spells.length], clock)

      pen.clip([0, 0, WIDTH, WALL.height + 1], () => {
        drawBricks(pen)
        drawDoor(pen, moment.open)
        drawWalker(pen, moment, time)
      })
      pen.line([0, WALL.height], [WIDTH, WALL.height], PAPER.ink, 1.6)
      drawCode(pen, spells[index % spells.length], moment, { file, time, letter })
      drawTalk(pen, spells[index % spells.length], moment, passed)
      drawSteps(pen, moment.step, steps)
    },
  }
})
