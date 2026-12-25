import type { PhotoId } from './photos'

/**
 * 2018 年的個人網站。原站是全英文的，所以內容只有英文，頁面上標成 lang="en"。
 * 文字是重新寫的，只描述照片裡看得到的東西。
 */

/** 首頁輪播 */
export const SLIDES = ['beach-huts', 'bay-sunset', 'cyan-car', 'lavender'] as const satisfies readonly PhotoId[]

/** 首頁的九宮格 */
export const DAILY_LIFE = [
  'bulldog', 'toy-truck', 'pelican', 'peppers', 'sheep', 'snow-bike', 'barrels', 'blue-window', 'beached-boat',
] as const satisfies readonly PhotoId[]

/** 相簿上方的三個分類；第四格「全部」是縮圖拼起來的 */
export const CATEGORIES = [
  { name: 'PLACE', photo: 'night-lane' },
  { name: 'PEOPLE', photo: 'snow-walker' },
  { name: 'NATURE', photo: 'misty-cliffs' },
] as const satisfies readonly { name: string, photo: PhotoId }[]

/** 相簿一列三張，寬的輪流放在左邊和右邊 */
export const GALLERY_ROWS = [
  ['strand', 'jetty', 'sunset-birches'],
  ['autumn-maples', 'thunder-cloud', 'river-valley'],
  ['old-town-night', 'ice-drop', 'birches'],
  ['rails', 'sun-lantern', 'autumn-alley'],
] as const satisfies readonly (readonly PhotoId[])[]

interface Story {
  photo: PhotoId
  title: string
  text: string
}

/** 遊記最上面的大圖 */
export const COVER = {
  photo: 'river-dusk',
  title: 'The river keeps the last light',
  text: 'Down in the valley it is already evening. The water stays bright a little longer than the trees do.',
} as const satisfies Story

export const STORIES = [
  {
    photo: 'thorn-tree',
    title: 'The only shade around',
    text: 'One thorn tree on a dry plain, spread as wide as an umbrella. At noon it owns all the shade there is, and the grass underneath is the greenest for miles.',
  },
  {
    photo: 'hill-castle',
    title: 'White against the hill',
    text: 'Pale walls and one thin tower in front of a dark slope. From down here it looks like a drawing somebody cut out and leaned against the mountain.',
  },
  {
    photo: 'white-city',
    title: 'The city without edges',
    text: 'Fog in the night, frost by morning. Every branch has turned white, and the far side of town has quietly gone missing.',
  },
  {
    photo: 'red-house',
    title: 'Somebody is home',
    text: 'Half the house is grey stone, the other half is red. The snow lies deep in the garden, but the steps to the door have been swept.',
  },
] as const satisfies readonly Story[]

export const TOPICS = ['Attraction', 'Food', 'Living', 'Traffic', 'Shopping', 'All'] as const
export const TABS = ['Popular', 'Upcoming'] as const

export const ABOUT = [
  'Everything here was typed by hand. No template, no page builder, just one stylesheet after another until the hexagons lined up.',
  'It was made for a front-end course, and it was a first try at giving photographs a home of their own: a gallery to wander through, a travel journal to read and a door to log in by.',
  'The shop, the upload button and the login never worked. They were there because a real site would have had them.',
] as const

export const OFFICE = ['行者基因工作室 WalkerGene', 'Monday - Sunday', '1:00PM - 9:00PM', 'closed on public holidays'] as const

/** 還原說明裡要列出處的照片，依出現的順序 */
export const SITE_PHOTOS: readonly PhotoId[] = [
  ...SLIDES,
  ...DAILY_LIFE,
  ...CATEGORIES.map(({ photo }) => photo),
  ...GALLERY_ROWS.flat(),
  COVER.photo,
  ...STORIES.map(({ photo }) => photo),
]
