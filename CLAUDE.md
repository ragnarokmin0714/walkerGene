# WalkerGene Museum

個人博物館網站。架構、指令，以及新增作品、特效、外觀的步驟見 [README.md](README.md)。

## 規則

- 註解與介面文字用繁體中文（台灣用語）；README 用英文；commit 訊息用英文的 Conventional Commits。
- 介面文字一律放 `client/messages/`（特效室展品的名稱、說明、圖上的字在 `messages/exhibits/`），內容放 `client/src/content/`，中文、英文、日文同時補齊。改了標題或 Chaser 頁的字就執行 `pnpm fonts`。
- 一個檔案最多 400 行，函式最多 50 行（特效 100 行、腳本 70 行），不用 `any`。
- 顏色用 `globals.css` 的變數。展區色是 `--hall`；深色展櫃加上 `dark` 與 `bg-vitrine`。團隊看板與論文稿會把展櫃換成紙面，所以裡面非要暗底不可的內容（發光的畫布）自己再包一層 `dark`。
- 外觀的裝飾寫在 `client/src/app/looks/`，用 `data-slot` 找元件。元件本身不判斷現在是哪一種外觀，要換畫布內容時才用 `useTheme()`。
- `client/src/app/[locale]/(restored)/` 是還原的舊站：版面、顏色、間距照原站，樣式寫在自己的 CSS，不套用館內的設計，也不隨外觀改變。改動之前先和原站比對。
- 同一個資料夾裡的 `early/red/`（緋紅構成）、`early/white/`（素白行跡）是照舊設計圖新做的兩個作品，不是還原：首頁的排法照圖，另外四個分頁、特效和手機版自己設計，顏色對比要過無障礙檢查。它們的特效只給自己用，不進特效室。
- `src/refs/` 是照影片版面排的單檔頁面，用來比對還原程度：文字用英文、不進 `messages/`，影片裡的品牌、帳號、專案名稱一律換掉，數字都是編的。`public/refs/` 的 web1–11 是更早的單檔頁面，直接改那裡；其他的由 `pnpm refs` 產生，不要手改。
- `src/effects/` 不得引用頁面、文案或 next-intl，只能引用自己與 `core/`；`create-effect.tsx` 是唯一碰 React 的地方。
- 特效不可直接使用 `Math.random`、`Date` 或 `requestAnimationFrame`，改用 `core/random.ts` 與 `core/stage.ts`。
- 統計數字只能由 `server/jobs/collect_stats.py` 產生，不要手改 `stats.json`。
- 不放真實姓名、電話、電子郵件、別人的照片或文章。照片只收 CC0 與公有領域，登記在 `photos.ts` 後用 `pnpm photos` 下載，出處會一起記下來。
- 諜報螢幕只取氣氛，不放電影的片名、標誌、劇照或畫面上的原文。

## 完成之前

在 `client/` 執行 `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e`；動到特效時再執行 `pnpm effects:compare`。動到 `server/jobs` 時執行 `python3 -m unittest discover -s server/jobs/tests`。
