import { mix, TAU } from '../core/math'
import { trace, WHITE, type Figure } from './space'

/** 甜甜圈一樣的虹膜：外圈連到三瓣形的洞 */
export const chroma: Figure = (pen, time) => {
  const { ctx } = pen
  const hole = (angle: number) => 15 + 4.5 * Math.cos(angle * 3 + time * 1.2)

  for (let i = 0; i < 150; i++) {
    const from = i / 150 * TAU
    const to = from + 0.75 + 0.2 * Math.sin(time * 0.7)
    const radius = 39 * (1 + 0.05 * Math.sin(from * 2 + time))
    const shine = 0.5 + 0.5 * Math.cos(from * 3 + time * 1.2 - 0.6)
    const warm = 0.5 + 0.5 * Math.sin(from + time * 0.5)

    pen.line(
      [Math.cos(from) * radius * 0.84, Math.sin(from) * radius],
      [Math.cos(to) * hole(to), Math.sin(to) * hole(to)],
      `rgba(${mix(140, 255, warm)},205,${mix(255, 165, warm)},${0.25 + 0.75 * shine * shine})`,
    )
  }

  const edge = trace(60, (i) => {
    const angle = i / 60 * TAU

    return [Math.cos(angle) * hole(angle), Math.sin(angle) * hole(angle)]
  })

  pen.area(edge, '#020206')
  pen.poly(edge, WHITE, 1)
  ctx.save()
  ctx.scale(0.84, 1)
  pen.ring(0, 0, 40, WHITE, 1.1)
  ctx.restore()

  for (let i = 0; i < 70; i++) {
    const angle = i / 70 * Math.PI + 2.4 + time * 0.1
    const [x, y] = [Math.cos(angle), Math.sin(angle)]

    pen.line([x * 45, y * 45], [x * 48.5, y * 48.5], i % 9 ? '#d8d2c4' : WHITE, 0.9)
  }
}

/** 一束絲線，越往右越散開 */
export const silk: Figure = (pen, time) => {
  for (let j = 0; j < 26; j++) {
    const points = trace(40, (i) => {
      const u = i / 40
      const loose = 0.5 + 10 * u * u * (0.5 + 0.5 * Math.sin(time * 0.6))

      return [
        -42 + u * 84,
        24 * Math.sin(u * 5.2 + time * 1.1 + 0.9) * (1 - 0.3 * u) +
          (j / 25 - 0.5) * loose * 2.2 * Math.sin(u * 3 + time + j * 0.05),
      ]
    })

    pen.poly(points, `rgba(255,255,255,${j % 4 ? 0.16 : 0.26})`, 1.4)
  }
}

/** 雙股螺旋，中間一格一格的橫桿 */
export const helix: Figure = (pen, time) => {
  const { ctx } = pen
  const at = (u: number, turn: number) => {
    const angle = u * 9 + time * 1.4 + turn

    return { x: u * 88 - 44, y: 15 * Math.sin(angle), near: Math.cos(angle) }
  }

  ctx.save()
  ctx.rotate(0.3)

  for (let i = 0; i <= 26; i++) {
    const [a, b] = [at(i / 26, 0), at(i / 26, Math.PI)]

    pen.line([a.x, a.y], [b.x, b.y], `rgba(255,240,215,${0.16 + 0.2 * Math.abs(a.near)})`)
  }

  for (const turn of [0, Math.PI]) {
    for (let j = -1; j <= 1; j++) {
      const points = trace(60, (i) => {
        const { x, y } = at(i / 60, turn + j * 0.07)

        return [x, y + j]
      })

      pen.poly(points, j ? 'rgba(255,255,255,.3)' : WHITE, j ? 1 : 1.5)
    }
  }

  ctx.restore()
}

/** 扭轉的帶子繞成無限大，四個光點在上面跑 */
export const infinity: Figure = (pen, time) => {
  const size = (angle: number) => 38 / (1 + Math.sin(angle) ** 2 * 0.75)

  for (let j = 0; j < 14; j++) {
    const width = (j / 13 - 0.5) * 8
    const points = trace(90, (i) => {
      const angle = i / 90 * TAU
      const twist = width * Math.cos(angle + time * 0.8)

      return [
        size(angle) * Math.cos(angle) + twist * 0.6,
        size(angle) * Math.sin(angle) * Math.cos(angle) * 1.15 + twist * 0.5,
      ]
    })

    pen.poly(points, `rgba(235,235,250,${j % 13 ? 0.24 : 0.85})`, 1)
  }

  for (let k = 0; k < 4; k++) {
    const angle = time * 1.1 + k * TAU / 4

    pen.glow(size(angle) * Math.cos(angle), size(angle) * Math.sin(angle) * Math.cos(angle) * 1.15, 5, '#ffffff', 0.9)
  }
}

/** 一圈長短不一的線，像聲波繞成圓 */
export const iris: Figure = (pen, time) => {
  for (let i = 0; i < 150; i++) {
    const angle = i / 150 * TAU
    const [x, y] = [Math.cos(angle), Math.sin(angle)]
    const radius = 27 + 2 * Math.sin(angle * 3 + time)
    const length = 5 + 8 * Math.abs(Math.sin(angle * 7 + time * 2) * Math.sin(angle * 3 - time))

    pen.line(
      [x * (radius - length * 0.5), y * (radius - length * 0.5)],
      [x * (radius + length), y * (radius + length)],
      `rgba(${230 - 30 * x},255,${235 - 20 * y},${0.35 + 0.5 * Math.abs(Math.sin(angle * 15 + time))})`,
      1.1,
    )
  }

  pen.ring(0, 0, 21, 'rgba(255,255,255,.35)', 0.8)
}
