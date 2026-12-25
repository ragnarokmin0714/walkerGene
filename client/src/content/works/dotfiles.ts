import { GITHUB } from './links.ts'
import type { Work } from '../types'

export const DOTFILES: Work = {
  slug: 'dotfiles',
  name: 'dotfiles',
  kind: 'tool',
  wide: true,
  medium: ['Shell', 'systemd'],
  summary: {
    'zh-TW': '把一台空的 Linux 主機裝到能用：套件、排程、容器、HTTPS，一個模組一個模組來。',
    en: 'Takes a bare Linux host to a working one, module by module: packages, timers, containers, HTTPS.',
    ja: 'まっさらな Linux をすぐ使える状態にします。パッケージ、タイマー、コンテナ、HTTPS を、モジュール一つずつ。',
  },
  story: {
    'zh-TW': [
      '同一套 shell 函式庫，平常登入終端機時用它，部署工具也用它，所以判斷系統、寫紀錄、選單這些事只需要寫一次。',
      '每一步都能先預覽再執行。要覆蓋的檔案會先備份，重複執行也不會弄亂已經裝好的東西。',
    ],
    en: [
      'One shell library serves both the everyday terminal and the deploy tool, so detecting the system, logging and menus are written only once.',
      'Every step can be previewed before it runs. Files are backed up before they are replaced, and running it again leaves what is already set up alone.',
    ],
    ja: [
      '普段のターミナルでも導入ツールでも同じシェルライブラリを使うので、OS の判定、ログ、メニューは一度書くだけで済みます。',
      'どの手順も実行前に確認できます。上書きするファイルは先に控えを取り、もう一度実行しても設定済みのものを壊しません。',
    ],
  },
  details: {
    'zh-TW': [
      '支援 Ubuntu、Debian、RHEL、Rocky、Alma。',
      '每次修改都會在七種系統的容器裡跑過測試。',
      '可以只在沙盒資料夾裡試跑，不動到主機。',
    ],
    en: [
      'Supports Ubuntu, Debian, RHEL, Rocky and Alma.',
      'Every change is tested in containers of seven different releases.',
      'It can run inside a sandbox folder without touching the host.',
    ],
    ja: [
      'Ubuntu、Debian、RHEL、Rocky、Alma に対応。',
      '変更のたびに、七種類の OS のコンテナでテストします。',
      '本体に触らず、サンドボックスのフォルダーの中だけで試せます。',
    ],
  },
  notes: ['dry run', 'systemd'],
  images: [{
    id: 'dotfiles-list',
    alt: {
      'zh-TW': '終端機裡列出所有模組，每一行是模組名稱和它會安裝的東西',
      en: 'A terminal listing every module, one per line, with what each installs',
      ja: 'ターミナルに並ぶモジュールの一覧。一行に一つ、名前と入るものが書いてある',
    },
  }],
  source: `${GITHUB}/dotfiles`,
}
