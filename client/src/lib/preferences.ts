'use client'

import { useSyncExternalStore } from 'react'
import { MOTION_KEY, THEME_KEY, WHITE_KEY } from './boot-script'
import { isDark, THEMES, type Theme } from './themes'

const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

const notify = () => listeners.forEach((listener) => listener())

/** 無痕模式或停用儲存時 localStorage 會丟例外；設定記不住沒關係，畫面不能壞 */
const remember = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    // 只影響下次造訪的預設值
  }
}

/** 開機腳本已經把合法的值寫在 html 上 */
const readTheme = () => document.documentElement.dataset.theme as Theme

const readMotion = (): boolean => document.documentElement.dataset.motion !== 'off'

/** 〈素白行跡〉的兩個版本：關了燈的光路，和一開始就亮著的白紙 */
export type WhiteVersion = 'light' | 'paper'

const readWhite = () => document.documentElement.dataset.white as WhiteVersion

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.documentElement.classList.toggle('dark', isDark(theme))
  remember(THEME_KEY, theme)
  notify()
}

export function setMotion(enabled: boolean) {
  document.documentElement.dataset.motion = enabled ? 'on' : 'off'
  remember(MOTION_KEY, enabled ? 'on' : 'off')
  notify()
}

export function setWhiteVersion(version: WhiteVersion) {
  document.documentElement.dataset.white = version
  remember(WHITE_KEY, version)
  notify()
}

export const useTheme = (): Theme => useSyncExternalStore(subscribe, readTheme, () => THEMES[0])

/** 是否播放動態效果；訪客沒選過時跟隨系統的「減少動態效果」 */
export const useMotion = (): boolean => useSyncExternalStore(subscribe, readMotion, () => true)

export const useWhiteVersion = (): WhiteVersion => useSyncExternalStore(subscribe, readWhite, () => 'light')
