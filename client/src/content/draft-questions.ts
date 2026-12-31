import type { DraftLook } from './drafts'
import type { Localized } from '../i18n/routing'

export interface DraftQuestion {
  question: string
  answer: string
}

/** 兩個問與答；答案都要是真的，改了頁面記得回來對一次 */
export const DRAFT_QUESTIONS: Readonly<Record<DraftLook, Localized<readonly DraftQuestion[]>>> = {
  red: {
    'zh-TW': [
      { question: '這是以前的網站嗎？', answer: '不是。2018 年八、九月間只畫了一張首頁的圖，沒有做成網站。首頁是 2026 年照著圖做的，另外四頁圖上沒有，是順著同一種風格新設計的。' },
      { question: '照片是誰拍的？', answer: '圖上原本的照片是別的攝影師的作品，全部換掉了。現在這些取自 Wikimedia Commons，授權是 CC0 或公有領域，作者都列在右上角的「作品說明」裡。' },
      { question: '儀器上的數字是真的嗎？', answer: '是真的。捲到哪裡、滑鼠在哪裡、畫面多大，都是當下量出來的。' },
      { question: '商店什麼時候開？', answer: '不會開。鐵捲門拉得起來，架上是博物館的作品，只能看，不賣。' },
      { question: '登入的資料會送到哪裡？', answer: '哪裡都不會。名字和代號只留在那一頁，離開就沒有了。還是別輸入真正在用的密碼。' },
      { question: '黑板上畫的東西會留著嗎？', answer: '不會。拿起下面的粉筆就能畫，離開這一頁就擦掉了。' },
    ],
    en: [
      { question: 'Is this an old website?', answer: 'No. In August or September 2018 it was one picture of a home page, never a site. The home page was built from that picture in 2026. The other four pages are not in the picture. They are new, designed in the same style.' },
      { question: 'Who took the photos?', answer: 'The photos in the picture were another photographer’s work, so all of them were replaced. These come from Wikimedia Commons under CC0 or in the public domain. The authors are listed in the notes at the top right.' },
      { question: 'Are the numbers on the instruments real?', answer: 'Yes. How far you have scrolled, where your mouse is and how big your screen is are all measured as you look.' },
      { question: 'When does the shop open?', answer: 'It does not. The shutter goes up, and the museum’s works are on the shelves to look at. Nothing is for sale.' },
      { question: 'Where does my login go?', answer: 'Nowhere. The name and code stay on that page and are gone when you leave it. Even so, do not type a password you really use.' },
      { question: 'Will my chalk drawing stay?', answer: 'No. Pick up the chalk below and draw. It is wiped when you leave the page.' },
    ],
    ja: [
      { question: 'これは昔のサイトですか？', answer: 'いいえ。2018 年の 8〜9 月ごろに描いたのはトップページの絵一枚だけで、サイトにはなりませんでした。トップページは 2026 年に絵のとおりに作り、残りの四ページは絵にないので、同じ作風で新しくデザインしました。' },
      { question: '写真は誰が撮ったものですか？', answer: '絵にあった写真は別の写真家の作品だったので、すべて替えました。いまの写真は Wikimedia Commons の CC0 かパブリックドメインのものです。作者は右上の「このページについて」に載せています。' },
      { question: '計器の数字は本物ですか？', answer: '本物です。スクロールした位置、マウスの場所、画面の大きさを、その場で測っています。' },
      { question: 'ショップはいつ開きますか？', answer: '開きません。シャッターは上がりますが、棚にあるのは博物館の作品で、見るだけです。売り物ではありません。' },
      { question: 'ログインの内容はどこへ送られますか？', answer: 'どこにも送られません。名前とコードはそのページにあるだけで、離れると消えます。それでも、本当に使っているパスワードは入れないでください。' },
      { question: '黒板に描いたものは残りますか？', answer: '残りません。下のチョークを取れば描けますが、ページを離れると消えます。' },
    ],
  },
  white: {
    'zh-TW': [
      { question: '為什麼叫「素白行跡」？', answer: '畫面上幾乎只有白紙、墨和光，一直在走的只有那一排腳印。當年的圖沒有名字，這是 2026 年取的。' },
      { question: '這些特效是影片嗎？', answer: '不是，一段影片都沒有用。光、墨、霧、雨、樹和腳印，都是程式在你的瀏覽器裡當場畫的。' },
      { question: '每次來，樹都一樣嗎？', answer: '一樣。樹是從一個固定的數字長出來的，同一個數字永遠長出同一棵。搖它會晃，形狀不會變。' },
      { question: '不用滑鼠也能看嗎？', answer: '可以。換照片、抹開霧、打散字、搖樹都有按鈕，用鍵盤也按得到。不想看動畫的話，右上角可以全部停下來。' },
      { question: '手機上會少東西嗎？', answer: '不會。內容一樣，只是排成一欄，光和腳印都換一條窄的路走。' },
      { question: '信封裡的作品買得到嗎？', answer: '買不到，也不用買。商店沒有開過，收據上的合計永遠是 0，作品在館裡隨時都能看。' },
    ],
    en: [
      { question: 'Why “White Traces”?', answer: 'There is little here but white paper, ink and light, and only the footprints keep walking. The original picture had no name. This one was given in 2026.' },
      { question: 'Are these effects videos?', answer: 'No, there is not one video here. The light, ink, fog, rain, tree and footprints are drawn by code in your browser as you watch.' },
      { question: 'Is the tree the same every time?', answer: 'Yes. It grows from a fixed number, and the same number always grows the same tree. Shake it and it sways, but its shape stays.' },
      { question: 'Can I see it without a mouse?', answer: 'Yes. Changing a photo, wiping the fog, scattering the letters and shaking the tree all have buttons that work from a keyboard. If you would rather not see things move, the button at the top right stops everything.' },
      { question: 'Is anything missing on a phone?', answer: 'No. It is all there in one column, and the light and the footprints take a narrower road.' },
      { question: 'Can I buy the works in the envelopes?', answer: 'You cannot, and you need not. The shop never opened, the total on the receipt is always 0, and the works are in the museum whenever you want to see them.' },
    ],
    ja: [
      { question: 'なぜ「白の足跡」なのですか？', answer: '画面にあるのはほとんど白い紙と墨と光だけで、歩きつづけるのは足あとだけだからです。元の絵に名前はなく、2026 年につけました。' },
      { question: 'この動きは動画ですか？', answer: 'いいえ、動画は一つも使っていません。光も墨も霧も雨も木も足あとも、プログラムがブラウザーの中でその場で描いています。' },
      { question: '木は毎回同じですか？', answer: '同じです。決まった数から育つので、同じ数からはいつも同じ木が生えます。揺らせばしなりますが、形は変わりません。' },
      { question: 'マウスがなくても見られますか？', answer: '見られます。写真を替える、霧をぬぐう、文字を散らす、木を揺らす。どれもボタンがあり、キーボードで押せます。動きを見たくないときは、右上のボタンで全部止められます。' },
      { question: 'スマートフォンだと何か減りますか？', answer: '減りません。中身は同じで一列に並び、光も足あとも、もっと細い道を通ります。' },
      { question: '封筒の作品は買えますか？', answer: '買えませんし、買わなくて大丈夫です。ショップは開いたことがなく、レシートの合計はいつも 0。作品は館内でいつでも見られます。' },
    ],
  },
}
