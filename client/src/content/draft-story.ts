import type { GALLERY_PHOTOS } from './draft-pages'
import type { Localized } from '../i18n/routing'

/** 素白行跡的照片一張一句，順著光的路讀下來是同一個故事；首頁用前八句 */
export const WHITE_STORY: Readonly<Record<(typeof GALLERY_PHOTOS.white)[number], Localized>> = {
  'red-house': { 'zh-TW': '下雪那天，路從這扇門開始。', en: 'The day it snowed, the road began at this door.', ja: '雪の日、道はこの扉から始まった。' },
  'white-city': { 'zh-TW': '整座城都白了，只剩腳印認得路。', en: 'The whole city went white. Only the footprints knew the way.', ja: '街はすっかり白くなり、道を知るのは足あとだけ。' },
  strand: { 'zh-TW': '走到海邊，浪把路收了回去。', en: 'At the shore, the waves took the road back.', ja: '海辺に出ると、波が道を連れ帰った。' },
  'river-dusk': { 'zh-TW': '天快黑了，光還沿著河走。', en: 'Night was coming, and the light kept walking along the river.', ja: '日が暮れても、光は川沿いを歩いていた。' },
  'snow-bike': { 'zh-TW': '車騎不動了，人就用走的。', en: 'The bicycle gave up here, so we walked.', ja: '自転車はここまで。あとは歩いていく。' },
  'beached-boat': { 'zh-TW': '船也停著，等下一次漲潮。', en: 'The boat had stopped too, waiting for the tide.', ja: '船も止まって、次の潮を待っている。' },
  sheep: { 'zh-TW': '有人先到了，正在休息。', en: 'Someone got here first, and was resting.', ja: '先に着いただれかが、ひと休み。' },
  'blue-window': { 'zh-TW': '牆是白的，窗還記得天空。', en: 'The wall is white. The window remembers the sky.', ja: '壁は白い。窓は空を覚えている。' },
  'snow-walker': { 'zh-TW': '前面還有一個人，提著兩點紅。', en: 'Someone was still ahead, carrying two spots of red.', ja: '前にまだ一人、赤い点を二つ提げて。' },
  'misty-cliffs': { 'zh-TW': '霧裡看不見頂，就看腳下。', en: 'The top was lost in mist, so we watched our feet.', ja: '頂は霧の中。だから足もとを見た。' },
  'ice-drop': { 'zh-TW': '冬天最後剩下這一滴。', en: 'This one drop was all that was left of winter.', ja: '冬の終わりに残った、この一粒。' },
  birches: { 'zh-TW': '走出林子，已經是春天了。', en: 'Out of the wood, and it was spring.', ja: '林を抜けると、もう春だった。' },
}
