import { LIGHT_THEMES, THEMES } from './themes'

export const THEME_KEY = 'wg-theme'
export const MOTION_KEY = 'wg-motion'

const [FALLBACK] = THEMES
const list = (names: readonly string[]) => `'${names.join(' ')}'.split(' ')`

/**
 * 在第一次繪製之前套用外觀與動態設定，避免畫面閃一下。
 * 內容固定不變，scripts/csp.mjs 會把它的雜湊值寫進 CSP。
 */
export const BOOT_SCRIPT = `(function(){var d=document.documentElement;function g(k){try{return localStorage.getItem(k)}catch(e){return null}}var t=g('${THEME_KEY}');if(${list(THEMES)}.indexOf(t)<0)t='${FALLBACK}';d.dataset.theme=t;d.classList.toggle('dark',${list(LIGHT_THEMES)}.indexOf(t)<0);var m=g('${MOTION_KEY}');d.dataset.motion=m==='on'||m==='off'?m:matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'on'})()`
