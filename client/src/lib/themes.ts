/** 四種外觀，順序就是選單的順序；第一個是預設。後兩種模仿諜報片裡的電腦畫面 */
export const THEMES = ['night', 'day', 'intercept', 'satellite'] as const

export type Theme = (typeof THEMES)[number]

/** 只有日間館是淺色的 */
export const isDark = (theme: Theme): boolean => theme !== 'day'
