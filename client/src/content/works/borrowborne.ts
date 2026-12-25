import { GITHUB, PAGES } from './links.ts'
import type { Work } from '../types'

export const BORROWBORNE: Work = {
  slug: 'borrowborne',
  name: 'Borrowborne',
  kind: 'play',
  wide: true,
  medium: ['Rust', 'egui', 'WebAssembly'],
  summary: {
    'zh-TW': '咒語就是 Rust 程式碼的解謎 RPG。編譯得過，門才會開。',
    en: 'A puzzle RPG whose spells are real Rust code. The door opens when it compiles.',
    ja: 'Rust のコードがそのまま呪文になる謎解き RPG。コンパイルが通れば、扉が開きます。',
  },
  story: {
    'zh-TW': [
      '每一道謎題都是鎖住的門，鑰匙是一段編譯得過的 Rust 程式。在這個世界裡，借用檢查器是物理定律，執行時 panic! 就是真的死掉。',
      '地圖每一區對應這門語言的一章，走完一輪，等於把 Rust 從頭學過一次。第一次解開謎題會得到「迴響」，可以拿來換提示；死的時候會全部掉在原地，得回去解開那一題才撿得回來。',
    ],
    en: [
      'Every puzzle is a locked door, and the key is a Rust program that compiles. The borrow checker is a law of physics here, and a panic! at runtime means you really die.',
      'Each region of the map is one chapter of the language, so finishing a run means you have learned Rust from the start. Solving a puzzle for the first time earns echoes, which buy hints. Die and you drop them all where you fell, until you go back and solve that puzzle.',
    ],
    ja: [
      'どの謎も鍵のかかった扉で、鍵になるのはコンパイルが通る Rust のプログラムです。この世界では借用チェッカーが物理法則で、実行中に panic! すると本当に死にます。',
      '地図の地域ひとつひとつが、この言語の一章にあたります。一周すれば、Rust を最初から学び直したことになります。謎を初めて解くと「残響」がもらえ、ヒントと交換できます。死ぬとその場に全部落とすので、同じ謎を解きに戻らないと拾えません。',
    ],
  },
  details: {
    'zh-TW': [
      '判定用的是真正的 Rust 編譯器，不是比對答案。',
      '每一輪會抽到一種詛咒，例如整輪禁用 .clone()。',
      '介面與劇情有三種語言。',
    ],
    en: [
      'Spells are judged by the real Rust compiler, not by comparing answers.',
      'Every run rolls a curse, such as .clone() being forbidden throughout.',
      'The interface and the story come in three languages.',
    ],
    ja: [
      '判定するのは本物の Rust コンパイラで、答え合わせではありません。',
      '一周ごとに呪いを一つ引きます。たとえば、最後まで .clone() 禁止。',
      '画面と物語は三つの言語で読めます。',
    ],
  },
  notes: ['borrow checker', 'panic! = death'],
  images: [{
    id: 'borrowborne-puzzle',
    alt: {
      'zh-TW': 'Borrowborne 的謎題畫面：左邊是題目與敘述，右邊是寫咒語的程式碼編輯區',
      en: 'A Borrowborne puzzle: the task on the left, the code editor for the spell on the right',
      ja: 'Borrowborne の謎の画面。左に問題と物語、右に呪文を書くコードエディター',
    },
  }],
  demo: {
    url: `${PAGES}/borrowBorne/`,
    note: {
      'zh-TW': '網頁版會把你寫的咒語送到官方的 Rust Playground 編譯。',
      en: 'The web version sends the spells you write to the official Rust Playground to compile.',
      ja: 'ウェブ版では、書いた呪文を公式の Rust Playground に送ってコンパイルします。',
    },
  },
  source: `${GITHUB}/borrowBorne`,
}
