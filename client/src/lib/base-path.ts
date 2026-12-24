/** 部署子路徑；next/link 會自動加上，直接寫 src 的 <img>、fetch 需要自己加 */
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

/** 把 public 底下的路徑轉成實際網址 */
export const asset = (path: string): string => `${BASE_PATH}${path}`
