export interface StackLayer {
  top: number[]
  bottom: number[]
}

/** 把多條數列疊起來，回傳每一層的上緣與下緣；第一條在最下面 */
export function stackAreas(series: readonly (readonly number[])[]): StackLayer[] {
  const layers: StackLayer[] = []

  series.forEach((values, i) => {
    const bottom = i ? layers[i - 1].top : values.map(() => 0)

    layers.push({ bottom, top: values.map((value, x) => bottom[x] + value) })
  })

  return layers
}

/** 逐項累加 */
export function cumulate(values: readonly number[]): number[] {
  let total = 0

  return values.map((value) => (total += value))
}

/** 以 1、2、5 倍數為間隔的整齊刻度，從 0 開始，最後一個不小於 max；max 小於 1 時當作 1 */
export function niceTicks(max: number, count = 4): number[] {
  const top = Math.max(max, 1)
  const rough = top / count
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 5, 10].map((factor) => factor * power).find((size) => size >= rough) ?? rough
  const length = Math.ceil(top / step) + 1

  return Array.from({ length }, (_, i) => i * step)
}
