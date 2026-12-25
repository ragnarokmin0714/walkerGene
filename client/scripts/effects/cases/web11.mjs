const PAGE = 'web11-stock/index.html'
/** 視窗這麼大時舞台是 1:1，扣掉下面的指令列剛好剩 1280×645 */
const shared = {
  page: PAGE,
  canvas: 'ov',
  module: '/src/effects/house-build/engine.ts',
  viewport: { width: 1280, height: 720 },
  fonts: { mono: 'PXM,monospace', sans: 'PXS' },
}

/** 加快播放，不必真的等 30 秒 */
const SPEED = 6
const paint = [
  [', speed: 1,', `, speed: ${SPEED},`],
  // 元件自己畫底色，立體場景也畫在同一張畫布
  ['c.clearRect(0, 0, VW, VH);', 'rect(c, 0, 0, VW, VH, BG);'],
  ['P = pen3(t); const q', "c.drawImage($('gl'), 0, 0, VW, VH); P = pen3(t); const q"],
]

export const cases = [
  {
    ...shared,
    name: 'house-plan',
    params: `{ part: 'plan', speed: ${SPEED}, cursor: 'Drafter', project: 'HOUSE 01' }`,
    // 每格 0.1 秒：外牆、隔間、家具、尺寸、圖框、立面、全部的圖紙
    frames: [1, 12, 21, 35, 60, 80, 98, 110, 121, 131, 141, 149, 154, 158],
    patches: [
      ...paint,
      // 只播圖紙這一半
      ['const end = D3 ? CONFIG.length : 16;', 'const end = 16;'],
      ['(t - (D3 ? CONFIG.length : 16) + .3) / .3', '(t - 16 + .3) / .3'],
    ],
  },
  {
    ...shared,
    name: 'house-model',
    params: `{ part: 'model', speed: ${SPEED}, cursor: 'Drafter', project: 'HOUSE 01' }`,
    // 前 11 格在準備圖紙
    frames: [14, 23, 30, 36, 46, 53, 64, 75, 86, 96, 105, 118, 140, 150],
    patches: [
      ...paint,
      ['const S = { t: 0, on: true }', 'let waiting = 11; const S = { t: 16, on: true }'],
      ['S.t += dt * CONFIG.speed;', 'if (waiting-- > 0) return; S.t += dt * CONFIG.speed;'],
      ['max(1 - t / .25,', 'max(1 - (t - 16) / .25,'],
    ],
  },
]
