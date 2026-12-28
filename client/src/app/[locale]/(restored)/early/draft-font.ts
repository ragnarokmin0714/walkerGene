import { Inter } from 'next/font/google'

/** 兩張首頁提案的內文；和館內是同一個字型檔，但用自己的名稱，才不會跟著外觀換掉 */
export const draftBody = Inter({ subsets: ['latin'], variable: '--font-draft' })
