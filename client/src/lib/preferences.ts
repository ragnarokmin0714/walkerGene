'use client'

import { useSyncExternalStore } from 'react'
import { MOTION_KEY, THEME_KEY } from './boot-script'

/** 燈光：night = 夜間館（預設），day = 日間館 */
export type Theme = 'night' | 'day'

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

const readTheme = (): Theme =>
  document.documentElement.classList.contains('dark') ? 'night' : 'day'

const readMotion = (): boolean => document.documentElement.dataset.motion !== 'off'

export function setTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'night')
  remember(THEME_KEY, theme)
  notify()
}

export function setMotion(enabled: boolean) {
  document.documentElement.dataset.motion = enabled ? 'on' : 'off'
  remember(MOTION_KEY, enabled ? 'on' : 'off')
  notify()
}

export const useTheme = (): Theme => useSyncExternalStore(subscribe, readTheme, () => 'night')

/** 是否播放動態效果；訪客沒選過時跟隨系統的「減少動態效果」 */
export const useMotion = (): boolean => useSyncExternalStore(subscribe, readMotion, () => true)
