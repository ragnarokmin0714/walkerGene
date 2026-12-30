/**
 * 六種外觀，順序就是選單的順序；第一個是預設，也就是沒選過的人看到的樣子。
 * thesis 模仿一整頁攤開的論文稿，intercept 與 satellite 模仿諜報片裡的電腦畫面，
 * board 模仿貼滿彩色面板的團隊看板。
 */
export const THEMES = ['thesis', 'night', 'day', 'intercept', 'satellite', 'board'] as const

export type Theme = (typeof THEMES)[number]

export const LIGHT_THEMES: readonly Theme[] = ['day', 'board', 'thesis']

export const isDark = (theme: Theme): boolean => !LIGHT_THEMES.includes(theme)
