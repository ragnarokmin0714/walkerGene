import { GITHUB, PAGES } from './links.ts'
import type { Work } from '../types'

export const GRAPHICGENE: Work = {
  slug: 'graphicgene',
  name: 'graphicgene',
  kind: 'make',
  wide: true,
  medium: ['Rust', 'WebAssembly', 'TypeScript'],
  summary: {
    'zh-TW': '在瀏覽器裡畫向量圖的編輯器，核心用 Rust 寫成。',
    en: 'A vector graphics editor for the browser, built on a Rust core.',
    ja: 'ブラウザーで使えるベクター画像エディター。中核は Rust で書いています。',
  },
  story: {
    'zh-TW': [
      '矩形、橢圓、貝茲曲線、鉛筆和文字都能畫，文字包含中文。移動時會吸附到其他圖層，也有群組、漸層、虛線和對齊。作品會自動存在瀏覽器裡，可以匯出成 SVG 或 PNG。',
      '文件格式、顏色處理和繪圖的分工，一開始就留了位置給點陣繪圖和介面設計，以後不必重寫核心就能加上去。',
    ],
    en: [
      'Rectangles, ellipses, bezier paths, freehand lines and text, Chinese included. Things snap to each other as you move them, and there are groups, gradients, dashes and alignment. Work saves itself in the browser and exports as SVG or PNG.',
      'The document model, the colour pipeline and the render boundary leave room for raster editing and interface design, so both can be added later without rewriting the core.',
    ],
    ja: [
      '長方形、楕円、ベジェ曲線、鉛筆、文字が描けます。文字は中国語にも対応。動かすとほかのレイヤーに吸い付き、グループ、グラデーション、破線、整列もあります。作品はブラウザーに自動で保存され、SVG か PNG で書き出せます。',
      '文書の形式、色の処理、描画の分担には、ラスター編集や画面デザインをあとから足せる余地を最初から残してあります。中核を書き直す必要はありません。',
    ],
  },
  details: {
    'zh-TW': [
      '快捷鍵可以整組換成 Illustrator 的，也能一個一個改。',
      '同一套程式也有 Windows、macOS、Linux 的桌面版。',
      '畫面隨螢幕像素比重畫，放大不會糊。',
    ],
    en: [
      'Shortcuts can switch to Illustrator’s set, or be changed one by one.',
      'The same app runs in a desktop window on Windows, macOS and Linux.',
      'It redraws at the screen’s own pixel ratio, so zooming in stays sharp.',
    ],
    ja: [
      'ショートカットは Illustrator のものに丸ごと切り替えられ、一つずつ変えることもできます。',
      '同じプログラムに Windows、macOS、Linux のデスクトップ版もあります。',
      '画面のピクセル比に合わせて描き直すので、拡大してもぼやけません。',
    ],
  },
  notes: ['bezier', 'SVG export'],
  images: [{
    id: 'graphicgene-editor',
    alt: {
      'zh-TW': 'graphicgene 編輯器畫面：左側是圖層，中間是畫板，右側是屬性面板',
      en: 'The graphicgene editor: layers on the left, the artboard in the middle, properties on the right',
      ja: 'graphicgene の編集画面。左にレイヤー、中央にアートボード、右にプロパティ',
    },
  }],
  demo: {
    url: `${PAGES}/graphicgene/`,
    note: {
      'zh-TW': '畫的東西只會存在你自己的瀏覽器裡。',
      en: 'What you draw is kept only in your own browser.',
      ja: '描いたものは、自分のブラウザーの中にだけ保存されます。',
    },
  },
  source: `${GITHUB}/graphicgene`,
}
