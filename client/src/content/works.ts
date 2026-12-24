import type { Work, WorkKind } from './types'

const GITHUB = 'https://github.com/ragnarokmin0714'
const PAGES = 'https://ragnarokmin0714.github.io'

export const WORK_KINDS: readonly WorkKind[] = ['play', 'make', 'tool']

/** 館藏。順序就是展品編號，軌道球與作品廳都照這個順序 */
export const WORKS: readonly Work[] = [
  {
    slug: 'borrowborne',
    name: 'Borrowborne',
    kind: 'play',
    wide: true,
    medium: ['Rust', 'egui', 'WebAssembly'],
    summary: {
      'zh-TW': '咒語就是 Rust 程式碼的解謎 RPG。編譯得過，門才會開。',
      en: 'A puzzle RPG whose spells are real Rust code. The door opens when it compiles.',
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
    },
    notes: ['borrow checker', 'panic! = death'],
    images: [{
      id: 'borrowborne-puzzle',
      alt: {
        'zh-TW': 'Borrowborne 的謎題畫面：左邊是題目與敘述，右邊是寫咒語的程式碼編輯區',
        en: 'A Borrowborne puzzle: the task on the left, the code editor for the spell on the right',
      },
    }],
    demo: {
      url: `${PAGES}/borrowBorne/`,
      note: {
        'zh-TW': '網頁版會把你寫的咒語送到官方的 Rust Playground 編譯。',
        en: 'The web version sends the spells you write to the official Rust Playground to compile.',
      },
    },
    source: `${GITHUB}/borrowBorne`,
  },
  {
    slug: 'graphicgene',
    name: 'graphicgene',
    kind: 'make',
    wide: true,
    medium: ['Rust', 'WebAssembly', 'TypeScript'],
    summary: {
      'zh-TW': '在瀏覽器裡畫向量圖的編輯器，核心用 Rust 寫成。',
      en: 'A vector graphics editor for the browser, built on a Rust core.',
    },
    story: {
      'zh-TW': [
        '矩形、橢圓、貝茲曲線、鉛筆和文字都能畫，文字包含中文。移動時會吸附到其他圖層，也有群組、漸層、虛線和對齊。作品會自動存在瀏覽器裡，可以匯出成 SVG 或 PNG。',
        '文件格式、顏色處理和繪圖的分工，一開始就留了位置給點陣繪圖和介面設計，以後不必重寫核心就能加上去。',
      ],
      en: [
        'Rectangles, ellipses, bezier paths, freehand lines and text, Chinese included. Things snap to each other as you move them, and there are groups, gradients, dashes and alignment. Work saves itself in the browser and exports as SVG or PNG.',
        'The document model, the colour pipeline and the render boundary leave room for raster editing and interface design, so both can be added later without rewriting the core.',
      ],
    },
    details: {
      'zh-TW': [
        '快捷鍵可以整組換成 Illustrator 的，也能一個一個改。',
        '同一套程式也有 Windows、macOS、Linux 的桌面版。',
        '畫面隨螢幕像素比重畫，放大不會糊。',
      ],
      en: [
        'Shortcuts can switch to Illustrator’s set, or be changed one by one.',
        'The same app runs in a desktop window on Windows, macOS and Linux.',
        'It redraws at the screen’s own pixel ratio, so zooming in stays sharp.',
      ],
    },
    notes: ['bezier', 'SVG export'],
    images: [{
      id: 'graphicgene-editor',
      alt: {
        'zh-TW': 'graphicgene 編輯器畫面：左側是圖層，中間是畫板，右側是屬性面板',
        en: 'The graphicgene editor: layers on the left, the artboard in the middle, properties on the right',
      },
    }],
    demo: {
      url: `${PAGES}/graphicgene/`,
      note: {
        'zh-TW': '畫的東西只會存在你自己的瀏覽器裡。',
        en: 'What you draw is kept only in your own browser.',
      },
    },
    source: `${GITHUB}/graphicgene`,
  },
  {
    slug: 'chonkgene',
    name: 'chonkGene 肉肉賴桌',
    kind: 'play',
    wide: true,
    medium: ['Rust', 'WGSL'],
    summary: {
      'zh-TW': '十八隻胖嘟嘟的桌面寵物，整天賴在桌面上耍可愛。',
      en: 'Eighteen chubby desktop pets that lounge on your desktop all day being cute.',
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
    },
    notes: ['18 pets', 'soft belly'],
    images: [
      {
        id: 'chonkgene-family',
        alt: {
          'zh-TW': '十八隻寵物排成兩排坐著，每一隻下面寫著預設的名字',
          en: 'All eighteen pets sitting in two rows, each with its default name',
        },
      },
      {
        id: 'chonkgene-hero',
        alt: {
          'zh-TW': '寵物在桌面上跑步、用肚子滑行，其中一隻抓著一把氣球飄起來',
          en: 'Pets on a desktop, running and sliding on their bellies, one floating under balloons',
        },
      },
      {
        id: 'chonkgene-pond',
        alt: {
          'zh-TW': '寵物在鋪著金色沙灘的池塘裡玩水',
          en: 'Pets wading in a pond with golden sand round it',
        },
      },
    ],
    source: `${GITHUB}/chonkGene`,
  },
  {
    slug: 'gamegene',
    name: 'GameGene',
    kind: 'tool',
    wide: false,
    medium: ['Rust', 'egui'],
    summary: {
      'zh-TW': '單機遊戲用的記憶體掃描器：找出血量和金錢存在哪裡，再改掉或鎖住。',
      en: 'A memory scanner for single-player games: find where a value lives, then edit or freeze it.',
    },
    story: {
      'zh-TW': [
        '先輸入現在的數值掃一次，回遊戲讓它變動，再掃一次，位址就會越縮越少。找到的位址可以存成表格，下次不必重找。',
        '程式分成三塊：負責規則的核心、負責和作業系統打交道的平台層、負責畫面的介面。核心完全不呼叫作業系統，所以不用開真正的遊戲也能測試掃描邏輯。',
        '只給單機、離線的遊戲用。拿去改連線遊戲會違反服務條款，也會影響其他玩家。',
      ],
      en: [
        'Scan for the number you see, let it change in the game, scan again, and the list of addresses shrinks. What you find can be saved to a table, so there is no need to search again.',
        'It is split in three: a core that holds the rules, a platform layer that talks to the operating system, and the interface. The core never calls the system, so the scan logic can be tested without a real game.',
        'It is for single-player, offline games only. Using it on online games breaks their terms and affects other players.',
      ],
    },
    details: {
      'zh-TW': [
        'Windows 和 Linux 都能用。',
        '看得懂 Unity 遊戲的型別資訊，可以直接找欄位名稱。',
        '也能編輯遊戲存在登錄檔或設定檔裡的 PlayerPrefs。',
      ],
      en: [
        'Runs on Windows and Linux.',
        'Reads the type information of Unity games, so fields can be found by name.',
        'Also edits the PlayerPrefs a game keeps outside its memory.',
      ],
    },
    notes: ['/proc/mem', 'cheat table'],
    images: [{
      id: 'gamegene-window',
      alt: {
        'zh-TW': 'GameGene 的主視窗，左邊是掃描結果，右邊是已存的位址表',
        en: 'The GameGene window, with scan results and the table of saved addresses',
      },
    }],
    source: `${GITHUB}/gameGene`,
  },
  {
    slug: 'reelgene',
    name: 'reelgene',
    kind: 'tool',
    wide: false,
    medium: ['Rust', 'egui', 'ffmpeg'],
    summary: {
      'zh-TW': '可攜式影片下載器。斷線、關機、放著過夜，都會從停下的地方接著抓。',
      en: 'A portable video downloader that picks up where it stopped, whatever interrupted it.',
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
    },
    notes: ['resume', 'HLS'],
    images: [{
      id: 'reelgene-window',
      alt: {
        'zh-TW': 'reelgene 的下載佇列視窗',
        en: 'The reelgene window with its download queue',
      },
    }],
    source: `${GITHUB}/reelgene`,
  },
  {
    slug: 'glassblock',
    name: 'GlassBlock',
    kind: 'tool',
    wide: true,
    medium: ['JavaScript', 'Python', 'Manifest V3'],
    summary: {
      'zh-TW': '自己寫的瀏覽器廣告阻擋器，幾百行程式，每一行都能自己檢查。',
      en: 'A home-made ad blocker: a few hundred lines, every one of which you can check yourself.',
    },
    story: {
      'zh-TW': [
        '名字的意思是像玻璃一樣看得透。擴充功能本身只有幾百行，沒有用到任何套件；比對規則的工作交給瀏覽器，不需要在每個網頁裡塞一支程式去讀內容。',
        '規則來自公開的 EasyList、EasyList China 和 EasyPrivacy，由一支 Python 程式轉換成 Chrome 的格式。轉換後會先確認沒有超過數量上限，才換掉舊規則。',
      ],
      en: [
        'The name means what it says: see-through, like a pane of glass. The extension is a few hundred lines with no dependencies, and the browser does the matching, so no script has to sit in every page reading it.',
        'The rules come from the public EasyList, EasyList China and EasyPrivacy, converted to Chrome’s format by a Python script that checks the total stays under the limit before replacing the old ones.',
      ],
    },
    details: {
      'zh-TW': [
        '只要三個權限，說明文件逐一解釋用途。',
        '四組規則可以分開開關，馬上生效。',
        '更新下載失敗時，會保留原本能用的規則。',
      ],
      en: [
        'It asks for three permissions and explains what each one is for.',
        'Four rule sets switch on and off separately, with immediate effect.',
        'If an update fails to download, the working rules stay in place.',
      ],
    },
    notes: ['no deps', 'EasyList'],
    images: [{
      id: 'glassblock-popup',
      alt: {
        'zh-TW': 'GlassBlock 的工具列面板，列出四組規則的開關',
        en: 'The GlassBlock toolbar panel with a switch for each rule set',
      },
    }],
  },
  {
    slug: 'dotfiles',
    name: 'dotfiles',
    kind: 'tool',
    wide: true,
    medium: ['Shell', 'systemd'],
    summary: {
      'zh-TW': '把一台空的 Linux 主機裝到能用：套件、排程、容器、HTTPS，一個模組一個模組來。',
      en: 'Takes a bare Linux host to a working one, module by module: packages, timers, containers, HTTPS.',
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
    },
    notes: ['dry run', 'systemd'],
    images: [{
      id: 'dotfiles-list',
      alt: {
        'zh-TW': '終端機裡列出所有模組，每一行是模組名稱和它會安裝的東西',
        en: 'A terminal listing every module, one per line, with what each installs',
      },
    }],
    source: `${GITHUB}/dotfiles`,
  },
]

export const findWork = (slug: string): Work | undefined =>
  WORKS.find((work) => work.slug === slug)

/** 展品編號：WG.01、WG.02…，和入口軌道球上的數字一致 */
export const accession = (work: Work): string =>
  `WG.${String(WORKS.indexOf(work) + 1).padStart(2, '0')}`
