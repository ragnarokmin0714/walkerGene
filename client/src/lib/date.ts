/** 日期縮成「月/日」，給放不下全名的圖用；不受所在時區影響 */
export const monthDay = (date: string | number): string => {
  const day = new Date(date)

  return `${day.getUTCMonth() + 1}/${day.getUTCDate()}`
}
