import { GITHUB } from './links.ts'
import type { Work } from '../types'

export const CHONKGENE: Work = {
  slug: 'chonkgene',
  name: 'chonkGene 肉肉賴桌',
  kind: 'play',
  wide: true,
  medium: ['Rust', 'WGSL'],
  summary: {
    'zh-TW': '十八隻胖嘟嘟的桌面寵物，整天賴在桌面上耍可愛。',
    en: 'Eighteen chubby desktop pets that lounge on your desktop all day being cute.',
    ja: '一日じゅうデスクトップでごろごろしている、まるまるしたペット十八匹。',
  },
  story: {
    'zh-TW': [
      '柴犬、曼赤肯、九尾狐、貓頭鷹、小雞、水豚……每一隻都有自己的個性、睡法和小習慣。牠們會跑、會用肚子滑行、會跳到視窗上跟著一起移動，也會為了小事吵架，然後抱一抱和好。',
      '可以摸摸頭、抓下巴、抱起來。摸到喜歡的地方會瞇起眼睛，一直戳會生氣；曼赤肯的肚子是陷阱。不想被打擾時，一個按鍵就能全部藏起來。',
    ],
    en: [
      'A Shiba, a Munchkin, a nine-tailed fox, an owl, a chick, a capybara and more, each with its own temper, way of sleeping and small habits. They run, slide along on their bellies, hop onto windows and ride along, squabble over small things and make up with a hug.',
      'Pat their heads, scratch a chin, pick one up. They close their eyes when you find a spot they love and get cross if you keep poking. The Munchkin’s belly is a trap. One key hides them all.',
    ],
    ja: [
      '柴犬、マンチカン、九尾の狐、フクロウ、ひよこ、カピバラなど、それぞれに性格と寝方と小さな癖があります。走り、おなかで滑り、ウィンドウに飛び乗って一緒に動き、ささいなことでけんかをして、最後は抱き合って仲直りします。',
      '頭をなで、あごをかき、抱き上げられます。気に入った場所なら目を細め、つつき続けると怒ります。マンチカンのおなかは罠です。邪魔されたくないときは、キー一つで全員隠せます。',
    ],
  },
  details: {
    'zh-TW': [
      '肚子是真的會被壓扁再彈回來，不是播放圖片。',
      '每一種習慣、場景和法術都能個別關掉，可以全員一起關，也可以只關一隻。',
      '解壓縮就能執行，不需要系統管理員權限，也不連網路。',
    ],
    en: [
      'Bellies really squash and spring back; nothing is a played-back picture.',
      'Every habit, scene and spell can be switched off, for all of them or for one.',
      'Unpack and run: no administrator rights, no network access.',
    ],
    ja: [
      'おなかは本当につぶれて弾み返ります。画像の再生ではありません。',
      '癖も場面も魔法も個別に切れます。全員まとめてでも、一匹だけでも。',
      '解凍すればすぐ動きます。管理者権限は不要で、ネットにもつなぎません。',
    ],
  },
  notes: ['18 pets', 'soft belly'],
  images: [
    {
      id: 'chonkgene-family',
      alt: {
        'zh-TW': '十八隻寵物排成兩排坐著，每一隻下面寫著預設的名字',
        en: 'All eighteen pets sitting in two rows, each with its default name',
        ja: '二列に並んで座る十八匹。それぞれの下に最初の名前が書いてある',
      },
    },
    {
      id: 'chonkgene-hero',
      alt: {
        'zh-TW': '寵物在桌面上跑步、用肚子滑行，其中一隻抓著一把氣球飄起來',
        en: 'Pets on a desktop, running and sliding on their bellies, one floating under balloons',
        ja: 'デスクトップを走り、おなかで滑るペットたち。一匹は風船の束で浮いている',
      },
    },
    {
      id: 'chonkgene-pond',
      alt: {
        'zh-TW': '寵物在鋪著金色沙灘的池塘裡玩水',
        en: 'Pets wading in a pond with golden sand round it',
        ja: '金色の砂浜がある池で水遊びをするペットたち',
      },
    },
  ],
  source: `${GITHUB}/chonkGene`,
}
