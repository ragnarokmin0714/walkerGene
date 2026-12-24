export const THEME_KEY = 'wg-theme'
export const MOTION_KEY = 'wg-motion'

/**
 * 在第一次繪製之前套用燈光與動態設定，避免畫面閃一下。
 * 內容固定不變，scripts/csp.mjs 會把它的雜湊值寫進 CSP。
 */
export const BOOT_SCRIPT = `(function(){var d=document.documentElement;function g(k){try{return localStorage.getItem(k)}catch(e){return null}}d.classList.toggle('dark',g('${THEME_KEY}')!=='day');var m=g('${MOTION_KEY}');d.dataset.motion=m==='on'||m==='off'?m:matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'on'})()`
