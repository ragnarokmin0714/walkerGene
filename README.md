# 行者基因博物館 WalkerGene Museum

一個人的數位博物館：自己寫的作品、早期網站、實際數出來的數據，以及一間可以調參數的特效室。中英雙語，有夜間館與日間館兩種燈光。

| 展區 | 內容 |
|---|---|
| 入口 | 軌道球，七個節點對應七件館藏 |
| 作品 | 斜掛的展架，可以依分類篩選；有些作品能直接試玩 |
| 早期作品 | 2018 年的團隊專題、第一個個人網站，還有它們留下了什麼 |
| 數據室 | 從 Git 紀錄數出來的行數、提交與測試，以及每個專案一間房的工作室 |
| 特效室 | 館裡的動態效果，每一件都能換種子、拉滑桿，調好之後複製程式碼 |

## 開始

需要 Node 22.12 以上與 pnpm。

```sh
cd client
pnpm install
pnpm dev        # http://localhost:3001
```

## 結構

```
client/     Next.js 靜態網站（TypeScript、Tailwind、shadcn/ui、next-intl）
  messages/     中英文案
  media/        原始圖片；pnpm media 轉檔後放進 public/media
  src/content/  館藏、早期作品、特效清單、統計數字
  src/effects/  特效元件，和頁面無關，可以單獨拿去別的專案用
  scripts/      轉檔、字型、CSP、特效比對
  test/         單元測試與瀏覽器測試
server/     後端
  jobs/         Python：從本機的 Git 專案產生數據室的數字
```

網站本身是純靜態檔案，沒有後端也能完整運作。將來需要後端功能時，對外的服務放在 `server/api`（Rust）。

## 常用指令

都在 `client/` 底下執行。

| 指令 | 用途 |
|---|---|
| `pnpm build` | 建置到 `out/`，並替每一頁寫入 CSP |
| `pnpm preview` | 用靜態伺服器看 `out/` |
| `pnpm lint`、`pnpm typecheck`、`pnpm test` | 靜態檢查與單元測試 |
| `pnpm test:e2e` | 瀏覽器測試，對象是 `out/`，要先建置。加上 `ALL_BROWSERS=1` 會連 Firefox 與 WebKit（Safari 的核心）一起跑 |
| `pnpm media` | 轉換 `media/` 裡新增或改過的圖片 |
| `pnpm fonts` | 標題用到新的中文字時，更新標題字型 |
| `pnpm share` | 入口改版後，重拍分享連結用的預覽圖，要先建置 |
| `pnpm effects:compare` | 把特效和原始頁面逐格比對，只能在有原始頁面的電腦上執行 |

更新數據室的數字，在專案根目錄執行：

```sh
python3 server/jobs/collect_stats.py
```

它讀 `server/jobs/projects.json` 列出的本機專案，只輸出計數與日期，不含提交訊息、作者、檔名或路徑。

## 新增一件作品

1. 截圖放進 `client/media/`，執行 `pnpm media`。
2. 在 `client/src/content/works.ts` 加一筆，中英文都要寫，少一種 TypeScript 會報錯。
3. 在 `server/jobs/projects.json` 的相同位置加上專案路徑，執行統計程式。
4. 執行 `pnpm fonts` 與 `pnpm test`。圖片、統計、文案或字型有缺，測試會指出是哪一項。

## 新增一個特效

1. 在 `client/src/effects/<名稱>/` 放三個檔案：`types.ts` 是參數，`engine.ts` 用 `defineSketch` 寫怎麼準備、怎麼畫一格，`index.tsx` 用 `createEffect` 包成元件。
2. 亂數一律用 `core/random.ts`，同一個種子才會永遠畫出同一張圖。
3. 登記到 `src/content/exhibits.ts`（決定順序）與 `src/components/lab/specimens/`（圖示、滑桿、參數），再補上兩種語言的名稱與說明。少登記一處，TypeScript 或測試會指出來。
4. 如果是從別的頁面拆出來的，在 `scripts/effects/cases.mjs` 加一個比對案例。

尺寸、像素比、暫停、清空畫布、離開頁面時的清理都由 `core/stage.ts` 與 `core/sketch.ts` 處理，引擎只需要畫一格。會慢慢靠近目標的值要看 `view.still`：停用動態時時間不會前進，直接換成目標值。

## 部署

把 `client/out/` 放到任何靜態主機。

- 網站不在網域根目錄時，建置前設定 `BASE_PATH`，例如 `BASE_PATH=/walkergene pnpm build`。
- 設定 `SITE_URL` 之後，每一頁會加上語言版本與分享預覽，`sitemap.xml` 也會列出所有頁面。
- `out/_headers` 是 Cloudflare Pages 與 Netlify 的安全標頭設定。GitHub Pages 不能自訂標頭，只剩下寫在每一頁裡的 CSP。
- 內嵌試玩的作品放在 `ragnarokmin0714.github.io`。博物館如果也放在同一個網域，瀏覽器會把兩邊當成同一個網站，內嵌的 sandbox 就擋不住它們互相讀取資料，所以建議用另一個網域。
- 允許內嵌的網站列在 `client/scripts/csp.mjs` 的 `DEMO_HOSTS`。

## 內容原則

- 不放別人的照片、文章與付費字型。
- 早期專題的成員只用代號，不寫姓名，也不放肖像。
- 沒有追蹤程式。訪客按下「開始」試玩時，才會連到那件作品自己的網站。

## 授權

標題字型是 Noto Serif TC 的子集，採用 SIL Open Font License 1.1，全文在 `client/src/fonts/OFL.txt`。
