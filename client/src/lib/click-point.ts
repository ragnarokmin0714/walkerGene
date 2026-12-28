/** 點在一個東西上的哪裡，換算成比例（左上角 0,0、右下角 1,1）；用鍵盤按的沒有位置 */
export function clickPoint({ detail, clientX, clientY, currentTarget }: React.MouseEvent): { at?: readonly [number, number] } {
  if (!detail) return {}

  const { left, top, width, height } = currentTarget.getBoundingClientRect()

  return { at: [(clientX - left) / width, (clientY - top) / height] }
}
