/**
 * 每個特效元件要和哪個原始頁面比對，一個來源頁面一個檔。
 *
 * name      特效名稱，也是命令列上用來挑選的字
 * page      原始頁面（相對於參考資料夾）
 * canvas    原始頁面上的 canvas id
 * module    元件的繪圖引擎
 * viewport  瀏覽器視窗的大小；多半選在畫布剛好 1:1 的寬度
 * fonts     元件要改用的字型（省略時用原始頁面最常見的那一組）
 * patches   載入原始頁面時套用的文字替換：讓該特效有自己的亂數序列，並固定會影響畫面的外部狀態；
 *           也可以是函式，收到整頁原始碼、回傳改好的版本
 * params    傳給元件的參數（在瀏覽器裡求值的運算式）
 * frames    比對第幾格
 */
import { cases as web1 } from './web1.mjs'
import { cases as web10 } from './web10.mjs'
import { cases as web11 } from './web11.mjs'
import { cases as web2 } from './web2.mjs'
import { cases as web3 } from './web3.mjs'
import { cases as web4 } from './web4.mjs'
import { cases as web5 } from './web5.mjs'
import { cases as web6 } from './web6.mjs'
import { cases as web7 } from './web7.mjs'
import { cases as web8 } from './web8.mjs'
import { cases as web9 } from './web9.mjs'

export const cases = [
  ...web1, ...web2, ...web3, ...web4, ...web5, ...web6, ...web7, ...web8, ...web9, ...web10, ...web11,
]
