import { defineSketch } from '@/effects/core/sketch'
import { mount } from '../kit'

/** 方塊拼成的字，光一格一格掃過去 */
const LETTERS = [
  ['1110', '1001', '1001', '1001', '1110'],
  ['1111', '1000', '1110', '1000', '1111'],
  ['0111', '1000', '0110', '0001', '1110'],
  ['1001', '1010', '1100', '1010', '1001'],
]
/** 一格切成 3 × 3 個小方塊 */
const FINE = 3
const SIZE = 6
const WIDTH = LETTERS.length * 5 * FINE * SIZE
const HEIGHT = 5 * FINE * SIZE

const createWord = defineSketch<object>(({ ctx }) => {
  let time = 0

  return {
    design: [WIDTH, HEIGHT],
    settle: 2,
    frame: (_view, dt) => {
      time += dt
      LETTERS.forEach((rows, at) => rows.forEach((row, y) => [...row].forEach((dot, x) => {
        if (dot === '0') return

        for (let i = 0; i < FINE * FINE; i++) {
          const left = (at * 5 + x) * FINE + i % FINE
          const top = y * FINE + Math.floor(i / FINE)
          const wave = 0.5 + 0.5 * Math.sin(time * 2.2 - left * 0.16 + top * 0.12)

          ctx.fillStyle = `hsl(${22 + wave * 18} 95% ${48 + wave * 34}%)`
          ctx.fillRect(left * SIZE, top * SIZE, SIZE - 1, SIZE - 1)
        }
      })))
    },
  }
})

export const drawWord = (canvas: HTMLCanvasElement) => mount(canvas, createWord, {})
