import { GITHUB } from './links.ts'
import type { Work } from '../types'

export const REELGENE: Work = {
  slug: 'reelgene',
  name: 'reelgene',
  kind: 'tool',
  wide: false,
  medium: ['Rust', 'egui', 'ffmpeg'],
  summary: {
    'zh-TW': '可攜式影片下載器。斷線、關機、放著過夜，都會從停下的地方接著抓。',
    en: 'A portable video downloader that picks up where it stopped, whatever interrupted it.',
    ja: '持ち運べる動画ダウンローダー。回線が切れても電源を落としても、止まったところから続けます。',
  },
  story: {
    'zh-TW': [
      '複製連結就會列進清單，勾選要哪幾集，剩下的交給它。播放清單以片段為單位續傳，檔案以位元組為單位續傳；連結過期會自己重新取得。',
      '存檔之前會檢查內容：伺服器回傳錯誤頁面、解密金鑰不對、長度比播放清單短很多，都會抓出來，不會留下一個打不開的檔案。受 DRM 保護的影片一律不處理。',
    ],
    en: [
      'Copy a link and it appears in the list; tick the episodes you want and leave the rest to it. Playlists resume segment by segment, files byte by byte, and links that expire are fetched again.',
      'It checks what it saves. An error page in place of video, a key that does not fit, or a file far shorter than its playlist says is caught instead of being left as something that will not open. Video protected by DRM is never touched.',
    ],
    ja: [
      'リンクをコピーすると一覧に入るので、欲しい回に印を付ければ、あとは任せられます。プレイリストは断片ごと、ファイルはバイト単位で続きから再開し、期限切れのリンクは自動で取り直します。',
      '保存する前に中身を確かめます。サーバーがエラーページを返した、復号鍵が合わない、長さがプレイリストよりずっと短い。どれも見つけて、開けないファイルを残しません。DRM で保護された動画は扱いません。',
    ],
  },
  details: {
    'zh-TW': [
      '視窗和命令列共用同一個引擎。',
      '出錯時會說明原因和可以怎麼處理。',
      '單一執行檔，不用安裝，Windows 和 Linux 都能用。',
    ],
    en: [
      'The window and the command line share one engine.',
      'When something fails it says why, and what you can do about it.',
      'One executable, no installer, on Windows and Linux.',
    ],
    ja: [
      'ウィンドウとコマンドラインが同じエンジンを使います。',
      '失敗したときは、理由とできる対処を説明します。',
      '実行ファイル一つでインストール不要。Windows と Linux で動きます。',
    ],
  },
  notes: ['resume', 'HLS'],
  images: [{
    id: 'reelgene-window',
    alt: {
      'zh-TW': 'reelgene 的下載佇列視窗',
      en: 'The reelgene window with its download queue',
      ja: 'reelgene のダウンロード待ち一覧の画面',
    },
  }],
  source: `${GITHUB}/reelgene`,
}
