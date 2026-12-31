/** 學校、講座、課表都是編的，沒有任何真人或真的機構 */
export const FRIENDS = ['Northlight', 'FERNWOOD', 'Harbour College', 'tidewater', 'Bell & Loom', 'OSTRA', 'Institute of Small Machines'] as const

export const TOPICS = ['All', 'Robots', 'Language', 'Vision', 'Maths', 'Tools', 'Safety'] as const

export interface Lecture {
  title: string
  /** 寫在縮圖上的大字；有的只放圖案 */
  cover?: string
  hall: string
  topic: (typeof TOPICS)[number]
}

/** 順序就是縮圖的順序，前 12 個放在清單裡 */
export const LECTURES: readonly Lecture[] = [
  { title: 'A deep walk through a language model', cover: 'HOW IT\nREADS', hall: 'Main hall · 2026', topic: 'Language' },
  { title: 'What a network sees at night', hall: 'North room · 2026', topic: 'Vision' },
  { title: 'Waves, filters and why they matter', cover: 'JUST\nWAVES', hall: 'Main hall · 2025', topic: 'Maths' },
  { title: 'Reading code you did not write', hall: 'Workshop · 2026', topic: 'Tools' },
  { title: 'The curve that explains learning', cover: 'S-CURVES', hall: 'Blackboard room · 2024', topic: 'Maths' },
  { title: 'Count first, model later', cover: 'COUNT\nFIRST', hall: 'Workshop · 2025', topic: 'Tools' },
  { title: 'Attention, drawn by hand', hall: 'Main hall · 2026', topic: 'Language' },
  { title: 'Teaching a robot to tidy up', cover: 'TIDY\nBOTS', hall: 'Garage · 2026', topic: 'Robots' },
  { title: 'Maps for machines that wander', hall: 'Garage · 2025', topic: 'Robots' },
  { title: 'Measuring what could go wrong', cover: 'WHAT IF', hall: 'North room · 2026', topic: 'Safety' },
  { title: 'Seeing depth with one eye', hall: 'North room · 2025', topic: 'Vision' },
  { title: 'When to say no to a machine', cover: 'SAY NO', hall: 'Main hall · 2026', topic: 'Safety' },
]

export const STARTS = ['New to coding', 'I use the tools', 'I design things', 'I work with data', 'I know Python', 'I train models'] as const

export interface Goal {
  name: string
  wish: string
  /** 大綱：主題與課名 */
  outline: readonly (readonly [string, string])[]
}

export const GOALS: readonly Goal[] = [
  { name: 'Robot maker', wish: 'Build a small robot that waters my plants', outline: [['Motors', 'Teaching a robot to tidy up'], ['Maps', 'Maps for machines that wander'], ['Eyes', 'Seeing depth with one eye'], ['Care', 'Measuring what could go wrong']] },
  { name: 'Language tinkerer', wish: 'Write a helper that sorts my letters', outline: [['Reading', 'A deep walk through a language model'], ['Focus', 'Attention, drawn by hand'], ['Tools', 'Reading code you did not write'], ['Limits', 'When to say no to a machine']] },
  { name: 'Data reader', wish: 'Find out why my shop is quiet on Tuesdays', outline: [['Counting', 'Count first, model later'], ['Curves', 'The curve that explains learning'], ['Signals', 'Waves, filters and why they matter'], ['Doubt', 'Measuring what could go wrong']] },
  { name: 'Picture person', wish: 'Teach my camera to know my cats apart', outline: [['Seeing', 'What a network sees at night'], ['Depth', 'Seeing depth with one eye'], ['Waves', 'Waves, filters and why they matter'], ['Care', 'When to say no to a machine']] },
]

export const HOURS = [2, 4, 6, 10] as const
/** 整套課要花幾小時 */
export const TOTAL_HOURS = 14
