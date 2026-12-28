import { get2d } from './context'

/** 同一張圖的兩種格式；瀏覽器看不懂第一種時改用第二種 */
export interface PictureSource {
  src: string
  backup: string
}

async function load(url: string): Promise<HTMLImageElement> {
  const image = new Image()

  image.src = url
  await image.decode()

  return image
}

/** 載入並解碼好才交出去，第一次畫的時候不會卡 */
export const loadPicture = ({ src, backup }: PictureSource): Promise<HTMLImageElement> =>
  load(src).catch(() => load(backup))

/** 像 CSS 的 object-fit: cover：從圖的正中央裁出和版位一樣的形狀 */
export function coverBox(image: HTMLImageElement, width: number, height: number) {
  const { naturalWidth, naturalHeight } = image
  const scale = Math.min(naturalWidth / width, naturalHeight / height)
  const [w, h] = [width * scale, height * scale]

  return [(naturalWidth - w) / 2, (naturalHeight - h) / 2, w, h] as const
}

/** 裁好、縮好的一張；大小沒變就不重做 */
export function createCover() {
  const canvas = document.createElement('canvas')
  let last = ''

  return (image: HTMLImageElement, width: number, height: number): HTMLCanvasElement => {
    const key = `${image.src}@${width}x${height}`

    if (key === last) return canvas

    last = key
    canvas.width = width
    canvas.height = height

    const ctx = get2d(canvas)

    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, ...coverBox(image, width, height), 0, 0, width, height)

    return canvas
  }
}
