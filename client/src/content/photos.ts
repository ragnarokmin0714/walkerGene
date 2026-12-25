import type { Localized } from '../i18n/routing'

/** 舊站的版位比例（寬 ÷ 高）與要輸出的寬度 */
export const PHOTO_SHAPES = {
  banner: { ratio: 1.71, widths: [800, 1600] },
  hero: { ratio: 1.85, widths: [960, 1920] },
  card: { ratio: 1.65, widths: [480, 960] },
  story: { ratio: 1.49, widths: [480, 960] },
  wide: { ratio: 1.72, widths: [640, 1280] },
  tall: { ratio: 0.79, widths: [360, 720] },
} as const

export interface Photo {
  /** Wikimedia Commons 上的檔名；只收 CC0 與公有領域，scripts/photos.mjs 會逐張確認 */
  file: string
  shape: keyof typeof PHOTO_SHAPES
  /** 裁切時留在畫面中央的點，左上角是 0,0、右下角是 1,1；沒給就取正中央 */
  focus?: readonly [number, number]
  /** 要糊掉的一塊（左、上、寬、高，佔裁好的畫面的比例），例如看得清楚的車牌 */
  hidden?: readonly [number, number, number, number]
  alt: Localized
}

/** 還原舊站用的照片；原站用的是別人的作品，全部換掉 */
export const PHOTOS = {
  'beach-huts': {
    file: 'Beach huts at Stångehuvud 6.jpg',
    shape: 'banner',
    alt: { 'zh-TW': '岩石海岸邊的一排紅色木屋', en: 'A row of red wooden huts below pink coastal rocks', ja: '岩場の海辺に並ぶ赤い木の小屋' },
  },
  'bay-sunset': {
    file: 'Juan Griego Sunset.jpg',
    shape: 'banner',
    alt: { 'zh-TW': '夕陽下停在海灣裡的漁船', en: 'Fishing boats at anchor in a bay at sunset', ja: '夕日の湾に停まる漁船' },
  },
  'cyan-car': {
    file: 'Cyan 1952 Chevrolet beside a cobra-head street light in San Juan Bautista, Margarita Island, Venezuela.jpg',
    shape: 'banner',
    hidden: [0.449, 0.669, 0.041, 0.038],
    alt: { 'zh-TW': '停在路邊的藍綠色老車', en: 'A turquoise 1950s car parked by the road', ja: '道端に停まる青緑色の古い車' },
  },
  lavender: {
    file: "Lavender field at La Seigneurie de l'Île d'Orléans 1.jpg",
    shape: 'banner',
    alt: { 'zh-TW': '一行一行的薰衣草田', en: 'Rows of lavender running towards the trees', ja: '木立へ続くラベンダー畑' },
  },
  bulldog: {
    file: 'French bulldog in life jacket.jpg',
    shape: 'card',
    alt: { 'zh-TW': '穿著橘色救生衣站在水裡的法國鬥牛犬', en: 'A French bulldog in an orange life jacket, standing in the sea', ja: 'オレンジ色の救命胴衣を着て海に立つフレンチブルドッグ' },
  },
  'toy-truck': {
    file: 'Plastic toy truck and pail in sand.jpg',
    shape: 'card',
    alt: { 'zh-TW': '沙灘上載滿石頭的玩具卡車', en: 'A toy truck loaded with stones on the sand', ja: '石を積んで砂浜に置かれたおもちゃのトラック' },
  },
  pelican: {
    file: 'Pelican in Margarita island.jpg',
    shape: 'card',
    alt: { 'zh-TW': '站在水中木樁上的鵜鶘', en: 'A pelican perched on a stump in the water', ja: '水面の杭に止まるペリカン' },
  },
  peppers: {
    file: 'Ají dulce peppers at a market in Maracaibo.jpg',
    shape: 'card',
    alt: { 'zh-TW': '市場裡成堆的紅綠甜椒', en: 'A heap of green and red peppers at a market', ja: '市場に積まれた緑と赤の唐辛子' },
  },
  sheep: {
    file: 'Sheep lounging in the shade of a tree at Röe Castle.jpg',
    shape: 'card',
    alt: { 'zh-TW': '在樹蔭下休息的一群羊', en: 'Sheep resting in the shade of a tree', ja: '木陰で休む羊の群れ' },
  },
  'snow-bike': {
    file: 'Bike on a snowy street in Quebec City at night.jpg',
    shape: 'card',
    alt: { 'zh-TW': '半埋在雪裡的腳踏車', en: 'A bicycle half buried in snow', ja: '雪に半分埋もれた自転車' },
  },
  barrels: {
    file: 'Four barrels by the sea.jpg',
    shape: 'card',
    alt: { 'zh-TW': '海邊並排的四個木桶', en: 'Four wooden barrels lined up by the sea', ja: '海辺に並んだ四つの木樽' },
  },
  'blue-window': {
    file: 'Colonial Windows in San Juan Bautista.jpg',
    shape: 'card',
    alt: { 'zh-TW': '白牆上的藍色木窗', en: 'A blue barred window in a white wall', ja: '白い壁の青い格子窓' },
  },
  'beached-boat': {
    file: 'Beached wooden fishing boat leaning beside the lagoon at Chacachacare, Margarita Island, Venezuela.jpg',
    shape: 'card',
    alt: { 'zh-TW': '擱淺在沙灘上的小漁船', en: 'A small fishing boat leaning over on the beach', ja: '砂浜に傾いた小さな漁船' },
  },
  'night-lane': {
    file: 'Petit Champlain at night, Quebec city.jpg',
    shape: 'tall',
    focus: [0.42, 0.5],
    alt: { 'zh-TW': '夜裡的石板小巷，遠處是亮著燈的塔樓', en: 'A cobbled lane at night with a lit tower beyond', ja: '夜の石畳の路地と、奥に光る塔' },
  },
  'snow-walker': {
    file: 'Person walking in a snowstorm in Quebec City.jpg',
    shape: 'tall',
    focus: [0.74, 0.5],
    alt: { 'zh-TW': '提著兩個紅袋子走進風雪的背影', en: 'Someone seen from behind, walking into a snowstorm with two red bags', ja: '赤い袋を二つ提げて吹雪の中を歩く後ろ姿' },
  },
  'misty-cliffs': {
    file: 'Cliffs by a misty road in Holma.jpg',
    shape: 'tall',
    alt: { 'zh-TW': '霧中長滿青苔的岩壁', en: 'Mossy cliffs in the mist', ja: '霧に包まれた苔むす岩壁' },
  },
  strand: {
    file: 'Small panorama of Nørre Vorupør Strand.jpg',
    shape: 'wide',
    alt: { 'zh-TW': '沙丘下浪花拍打的海灘', en: 'Surf rolling onto a beach below dunes', ja: '砂丘の下に波が寄せる浜辺' },
  },
  jetty: {
    file: 'Jetty at Gullmarsvik on a rainy day.jpg',
    shape: 'tall',
    alt: { 'zh-TW': '雨天伸向海面的老木棧橋', en: 'An old wooden jetty reaching out to sea on a rainy day', ja: '雨の日、海へ伸びる古い木の桟橋' },
  },
  'sunset-birches': {
    file: 'Sunset with tree.jpg',
    shape: 'tall',
    alt: { 'zh-TW': '晚霞前一棵樹的剪影', en: 'A tree in silhouette against the sunset', ja: '夕焼けに浮かぶ一本の木の影' },
  },
  'autumn-maples': {
    file: 'Autumn trees and path in Quebec City.jpg',
    shape: 'tall',
    alt: { 'zh-TW': '小路旁轉紅的楓樹', en: 'Maples turning red beside a path', ja: '小道のそばで色づくカエデ' },
  },
  'thunder-cloud': {
    file: 'Thunder cloud over Gåseberg.jpg',
    shape: 'tall',
    alt: { 'zh-TW': '壓在屋頂上方的雷雨雲', en: 'A thundercloud building over the rooftops', ja: '屋根の上に広がる雷雲' },
  },
  'river-valley': {
    file: 'Jacques-Cartier River and Montagne de la Sautauriski on a cloudy morning.jpg',
    shape: 'wide',
    alt: { 'zh-TW': '流過森林山谷的河', en: 'A river running through a forested valley', ja: '森の谷を流れる川' },
  },
  'old-town-night': {
    file: 'Chateau Frontenac illuminated at night in Quebec City.jpg',
    shape: 'wide',
    alt: { 'zh-TW': '老城區的夜景', en: 'An old town lit up at night', ja: '旧市街の夜景' },
  },
  'ice-drop': {
    file: 'Ice on a branch in Quebec City.jpg',
    shape: 'tall',
    focus: [0.5, 0.62],
    alt: { 'zh-TW': '掛在枝頭的一顆冰珠', en: 'A bead of ice hanging from a branch', ja: '枝先に下がる氷の粒' },
  },
  birches: {
    file: 'Birch forest Gullmarsskogen 1.jpg',
    shape: 'tall',
    alt: { 'zh-TW': '春天的白樺林', en: 'A birch wood in spring', ja: '春の白樺林' },
  },
  rails: {
    file: 'Common railroad crossing.jpg',
    shape: 'tall',
    alt: { 'zh-TW': '在碎石上交叉的兩條鐵軌', en: 'Two rails crossing on gravel', ja: '砂利の上で交わる二本の線路' },
  },
  'sun-lantern': {
    file: 'Sun lantern in misty willows.jpg',
    shape: 'tall',
    alt: { 'zh-TW': '霧裡掛在柳樹旁的紅色太陽', en: 'A red sun hanging beside willows in the mist', ja: '霧の柳のそばに浮かぶ赤い太陽' },
  },
  'autumn-alley': {
    file: 'Tree-lined alley in autumn in the Parc du Bois-de-Coulonge.jpg',
    shape: 'wide',
    alt: { 'zh-TW': '鋪滿落葉的林蔭大道', en: 'An avenue of trees covered in fallen leaves', ja: '落ち葉に覆われた並木道' },
  },
  'river-dusk': {
    file: 'Jacques-Cartier River at dusk between forested slopes.jpg',
    shape: 'hero',
    alt: { 'zh-TW': '黃昏時兩岸都是森林的河', en: 'A river between forested slopes at dusk', ja: '夕暮れ、森の斜面に挟まれた川' },
  },
  'thorn-tree': {
    file: 'Umbrella-shaped thorn tree in dry grassland on Margarita Island, Venezuela.jpg',
    shape: 'story',
    alt: { 'zh-TW': '草原上一棵像傘的樹', en: 'An umbrella-shaped tree alone on the plain', ja: '草原に一本だけ立つ、傘のような木' },
  },
  'hill-castle': {
    file: 'Neuschwanstein Castle 2024.jpg',
    shape: 'story',
    alt: { 'zh-TW': '蓋在山坡上的白色城堡', en: 'A white castle on a mountainside', ja: '山の斜面に建つ白い城' },
  },
  'white-city': {
    file: 'Snow-covered Quebec City skyline in fog.jpg',
    shape: 'story',
    alt: { 'zh-TW': '被雪蓋住的城市', en: 'A city covered in snow', ja: '雪に覆われた街' },
  },
  'red-house': {
    file: 'Red house in snow near Quebec City.jpg',
    shape: 'story',
    alt: { 'zh-TW': '雪地裡的灰石房子，側邊是紅牆', en: 'A grey stone house with a red wing, in the snow', ja: '雪の中に建つ、灰色の石と赤い壁の家' },
  },
} as const satisfies Record<string, Photo>

export type PhotoId = keyof typeof PHOTOS
