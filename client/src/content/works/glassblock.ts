import type { Work } from '../types'

export const GLASSBLOCK: Work = {
  slug: 'glassblock',
  name: 'GlassBlock',
  kind: 'tool',
  wide: true,
  medium: ['JavaScript', 'Python', 'Manifest V3'],
  summary: {
    'zh-TW': '自己寫的瀏覽器廣告阻擋器，幾百行程式，每一行都能自己檢查。',
    en: 'A home-made ad blocker: a few hundred lines, every one of which you can check yourself.',
    ja: '自作のブラウザー広告ブロッカー。数百行しかなく、一行ずつ自分で確かめられます。',
  },
  story: {
    'zh-TW': [
      '名字的意思是像玻璃一樣看得透。擴充功能本身只有幾百行，沒有用到任何套件；比對規則的工作交給瀏覽器，不需要在每個網頁裡塞一支程式去讀內容。',
      '規則來自公開的 EasyList、EasyList China 和 EasyPrivacy，由一支 Python 程式轉換成 Chrome 的格式。轉換後會先確認沒有超過數量上限，才換掉舊規則。',
    ],
    en: [
      'The name means what it says: see-through, like a pane of glass. The extension is a few hundred lines with no dependencies, and the browser does the matching, so no script has to sit in every page reading it.',
      'The rules come from the public EasyList, EasyList China and EasyPrivacy, converted to Chrome’s format by a Python script that checks the total stays under the limit before replacing the old ones.',
    ],
    ja: [
      '名前のとおり、ガラスのように中が見えます。拡張機能そのものは数百行で、外部パッケージは使っていません。規則の照合はブラウザーに任せるので、ページごとに中身を読むスクリプトを入れる必要がありません。',
      '規則は公開されている EasyList、EasyList China、EasyPrivacy を、Python のスクリプトで Chrome の形式に変換したものです。件数の上限を超えていないと確かめてから、古い規則と入れ替えます。',
    ],
  },
  details: {
    'zh-TW': [
      '只要三個權限，說明文件逐一解釋用途。',
      '四組規則可以分開開關，馬上生效。',
      '更新下載失敗時，會保留原本能用的規則。',
    ],
    en: [
      'It asks for three permissions and explains what each one is for.',
      'Four rule sets switch on and off separately, with immediate effect.',
      'If an update fails to download, the working rules stay in place.',
    ],
    ja: [
      '必要な権限は三つだけ。何に使うかを説明書に一つずつ書いています。',
      '四組の規則を別々に切り替えられ、すぐに効きます。',
      '更新のダウンロードに失敗しても、使えていた規則はそのまま残ります。',
    ],
  },
  notes: ['no deps', 'EasyList'],
  images: [{
    id: 'glassblock-popup',
    alt: {
      'zh-TW': 'GlassBlock 的工具列面板，列出四組規則的開關',
      en: 'The GlassBlock toolbar panel with a switch for each rule set',
      ja: 'GlassBlock のツールバーのパネル。四組の規則のスイッチが並ぶ',
    },
  }],
}
