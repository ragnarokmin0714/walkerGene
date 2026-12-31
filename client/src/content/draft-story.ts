import type { GALLERY_PHOTOS } from './draft-pages'
import type { Localized } from '../i18n/routing'

/**
 * 素白行跡的照片一張一句：頁面是黑白的，只有照片有顏色，所以故事是顏色走失了，光出門去找。
 * 首頁用前八句，停在找到藍色；藝廊走完十二句。每一句說的顏色照片上都找得到，換照片時要一起改。
 */
export const WHITE_STORY: Readonly<Record<(typeof GALLERY_PHOTOS.white)[number], Localized>> = {
  'red-house': { 'zh-TW': '那年冬天，顏色都走失了，只剩一面紅牆。', en: 'That winter the colours went missing. One red wall stayed.', ja: 'その冬、色はみんな迷子になり、赤い壁だけが残った。' },
  'white-city': { 'zh-TW': '光出門去找，整座城都說沒看見。', en: 'The light set off to look. No one in the city had seen them.', ja: '光が探しに出た。街じゅう、だれも見ていないと言う。' },
  strand: { 'zh-TW': '海說藍色來過，往上游去了。', en: 'The sea said blue had been by, and gone upstream.', ja: '海が言う。青なら来たよ、川上へ行った。' },
  'river-dusk': { 'zh-TW': '到了上游，晚霞只肯借一點粉紅。', en: 'Upstream, the sunset would lend only a little pink.', ja: '川上の夕焼けは、桃色を少しだけ貸してくれた。' },
  'snow-bike': { 'zh-TW': '車陷在雪裡，上面掉了一小截綠色。', en: 'A bicycle, stuck in the snow, with a scrap of green on it.', ja: '雪に埋もれた自転車に、緑がひとかけら落ちていた。' },
  'beached-boat': { 'zh-TW': '船歪著頭想，說它載過一船的紅。', en: 'The boat tilted its head. It once carried a hold full of red.', ja: '船は首をかしげ、赤なら運んだことがあると言った。' },
  sheep: { 'zh-TW': '羊沒有說話，牠們正睡在金色上。', en: 'The sheep said nothing. They were asleep on the gold.', ja: '羊は何も言わない。金色の上で眠っている。' },
  'blue-window': { 'zh-TW': '原來藍色躲在窗裡，等人來敲。', en: 'Blue was behind a window all along, waiting for a knock.', ja: '青は窓の中にいた。だれかがたたくのを待って。' },
  'snow-walker': { 'zh-TW': '有人提著兩袋紅色，正要回家。', en: 'Someone was carrying two bags of red home.', ja: 'だれかが赤を二袋提げて、家へ帰るところ。' },
  'misty-cliffs': { 'zh-TW': '綠色早就到了，鋪在石頭上等。', en: 'Green had got here first, and lay on the rocks to wait.', ja: '緑は先に着いて、岩の上で待っていた。' },
  'ice-drop': { 'zh-TW': '冬天縮成一滴，什麼顏色都沒帶走。', en: 'Winter shrank to one drop, and took no colour with it.', ja: '冬は一粒に縮み、色は何も持っていかなかった。' },
  birches: { 'zh-TW': '光走進林子，大家都在。', en: 'The light walked into the wood. Everyone was there.', ja: '光が林に入ると、みんなそこにいた。' },
}
