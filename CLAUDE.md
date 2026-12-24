# WalkerGene Museum

個人博物館網站。架構、指令、新增作品與特效的步驟見 [README.md](README.md)。

## 規則

- 註解、文件、介面文字用繁體中文（台灣用語）；commit 訊息用英文的 Conventional Commits。
- 介面文字一律放 `client/messages/`，內容放 `client/src/content/`，兩種語言同時補齊。
- 一個檔案最多 400 行，函式最多 50 行（特效 100 行、腳本 70 行），不用 `any`。
- 顏色用 `globals.css` 的變數。展區色是 `--hall`；深色展櫃加上 `dark` 與 `bg-vitrine`。
- `src/effects/` 不得引用頁面、文案或 next-intl，只能引用自己與 `core/`；`create-effect.tsx` 是唯一碰 React 的地方。
- 特效不可直接使用 `Math.random`、`Date` 或 `requestAnimationFrame`，改用 `core/random.ts` 與 `core/stage.ts`。
- 統計數字只能由 `server/jobs/collect_stats.py` 產生，不要手改 `stats.json`。
- 不放真實姓名、電話、電子郵件、別人的照片或文章。

## 完成之前

在 `client/` 執行 `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e`；動到特效時再執行 `pnpm effects:compare`。動到 `server/jobs` 時執行 `python3 -m unittest discover -s server/jobs/tests`。
