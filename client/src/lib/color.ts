/** 色相（0 到 360）換成 0 到 1 的 RGB，固定高彩度；給 WebGL 用 */
export function hueToRgb(hue: number, saturation = 1, lightness = 0.6): [number, number, number] {
  const chroma = saturation * Math.min(lightness, 1 - lightness)
  const channel = (offset: number) => {
    const k = (offset + hue / 30) % 12

    return lightness - chroma * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }

  return [channel(0), channel(8), channel(4)]
}
