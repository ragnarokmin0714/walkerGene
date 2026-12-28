/**
 * 五種外觀，順序就是選單的順序；第一個是預設。
 * intercept 與 satellite 模仿諜報片裡的電腦畫面，board 模仿貼滿彩色面板的團隊看板。
 */
export const THEMES = ['night', 'day', 'intercept', 'satellite', 'board'] as const

export type Theme = (typeof THEMES)[number]

export const LIGHT_THEMES: readonly Theme[] = ['day', 'board']

export const isDark = (theme: Theme): boolean => !LIGHT_THEMES.includes(theme)
