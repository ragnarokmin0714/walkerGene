/** 個人網站的小圖示，照 2018 年的樣子重畫；都只是裝飾，名稱由旁邊的文字說明 */

type IconProps = React.ComponentProps<'svg'>

const line = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/** 六角形裡的字母：方正、中間切開一道 */
export function LetterG(props: IconProps) {
  return (
    <svg aria-hidden="true" fill="currentColor" viewBox="0 0 33.5 38" {...props}>
      <path d="M0 10V9Q0 0 9 0H24.5Q33.5 0 33.5 9V10Z" />
      <path d="M0 14.2H9.2V28.2H24V24.2H14.2V14.2H24.5Q33.5 14.2 33.5 23V29Q33.5 38 24.5 38H9Q0 38 0 29Z" />
    </svg>
  )
}

export function LetterT(props: IconProps) {
  return (
    <svg aria-hidden="true" fill="currentColor" viewBox="0 0 33.5 38" {...props}>
      <path d="M0 0H33.5V10H22.5V38H11V10H0Z" />
    </svg>
  )
}

/** 圓圈裡的購物車 */
export function RoundCart(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" {...props} {...line}>
      <circle cx="50" cy="50" r="46" strokeWidth="7.5" />
      <path d="M14 30H26L39 67" strokeWidth="7" />
      <path d="M29 37H82L73 59L36 62" strokeWidth="5.5" />
      <path d="M30 75H78" strokeWidth="6" />
      <circle cx="29" cy="75" fill="currentColor" r="4" strokeWidth="5" />
      <circle cx="79" cy="75" fill="currentColor" r="4" strokeWidth="5" />
    </svg>
  )
}

export function RoundPlus(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" {...props} {...line}>
      <circle cx="50" cy="50" r="46" strokeWidth="7.5" />
      <path d="M50 18V82M18 50H82" strokeWidth="11.5" />
    </svg>
  )
}

/** 圓圈裡的雙螺旋，是登入的入口 */
export function RoundHelix(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" {...props} {...line}>
      <path d="M83 17A46 46 0 0 1 37 94M17 83A46 46 0 0 1 63 6" strokeWidth="7.5" />
      <path d="M27 11C30 40 72 56 75 88M77 9C74 42 26 56 23 91" strokeWidth="7.5" />
      <path d="M34 18H66M38 28H60M44 37H55M45 63H56M39 73H61M36 83H68" strokeWidth="5" />
    </svg>
  )
}

export function SmallCart(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 80" {...props} {...line}>
      <path d="M5 6H19L37 58M24 16H94L82 45L33 49" strokeWidth="8" />
      <path d="M24 70H86" strokeWidth="8" />
      <circle cx="24" cy="70" fill="currentColor" r="5" strokeWidth="6" />
      <circle cx="86" cy="70" fill="currentColor" r="5" strokeWidth="6" />
    </svg>
  )
}

export function Heart(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 80" {...props} {...line}>
      <path d="M50 74C24 58 6 44 6 26C6 12 16 5 27 5C38 5 46 12 50 20C54 12 62 5 73 5C84 5 94 12 94 26C94 44 76 58 50 74Z" strokeWidth="8" />
    </svg>
  )
}

/** 頁尾的三個六角形：F、小鳥、IG */
const SOCIAL = {
  f: 'M20 14H44L43 27H32V33H42L41 45H32V62H20Z',
  bird: 'M10 50C20 51 26 49 31 45C24 44 21 40 20 36H25C18 33 16 28 16 23L21 24C15 19 15 12 18 7C26 16 34 21 44 21C42 10 54 4 62 11C66 10 69 9 72 7C71 11 69 13 67 15L73 13C72 16 69 19 66 21C66 45 44 62 10 50Z',
  ig: 'M8 12H23L21 60H11ZM50 11C60 11 67 15 69 21L58 28C56 25 53 24 50 25C44 26 41 31 41 37C41 44 44 49 49 48C52 48 54 46 55 43H49L50 34H69L66 60H57L56 56C53 60 49 62 44 61C33 60 27 50 27 37C27 23 35 12 50 11Z',
} as const

export function SocialHex({ name, className }: { name: keyof typeof SOCIAL, className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 150 130">
      <path className="wg-social-hex" d="M37.5 0H112.5L150 65L112.5 130H37.5L0 65Z" />
      <path className="wg-social-mark" d={SOCIAL[name]} transform={name === 'f' ? 'translate(43 27)' : 'translate(36 28)'} />
    </svg>
  )
}

/** 作者頭像：原站放的是攝影師本人，改成一張簡單的笑臉 */
export function Avatar(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 60" {...props}>
      <circle cx="30" cy="30" fill="#2a86a3" r="30" />
      <path d="M8 60C10 46 20 42 30 42S50 46 52 60Z" fill="#17272e" />
      <circle cx="30" cy="26" fill="#f3dcc6" r="14" />
      <path d="M16 24C16 12 24 8 31 9C40 9 45 16 44 24C38 22 34 19 31 16C27 20 22 23 16 24Z" fill="#3b2a22" />
      <path d="M24 30C27 35 33 35 36 30" fill="none" stroke="#3b2a22" strokeLinecap="round" strokeWidth="2" />
      <circle cx="25" cy="26" fill="#3b2a22" r="1.6" />
      <circle cx="35" cy="26" fill="#3b2a22" r="1.6" />
    </svg>
  )
}
