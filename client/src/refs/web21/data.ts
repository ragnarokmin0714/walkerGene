/** 全部是編的：代號、帳號、檔名與說的話都不是真的 */
export const ASSETS = [
  { name: 'AMBR', color: '#f0480f', share: 0.5 },
  { name: 'TIDE', color: '#2f6be8', share: 0.3 },
  { name: 'FERN', color: '#7a4be0', share: 0.2 },
] as const

export const OUTCOMES = ['AMBR closes up', 'TIDE closes up', 'FERN closes up', 'AMBR closes down', 'TIDE closes down', 'FERN closes down'] as const
export const CLUES = ['Funding rate', 'quote 88,728', 'Big wallet', 'Order book', 'basis', '@orbit_wren', '@dusk_heron', 'post 41,203'] as const

export const KINDS = ['Function', 'Class', 'Method', 'Module', 'Variable', 'External'] as const
export const LINKS = ['CALLS', 'IMPORTS', 'EXTENDS', 'DEFINES', 'METHOD_OF'] as const

export const STEPS = ['Graph build', 'Env setup', 'Simulation', 'Report', 'Interaction'] as const

export const CALLS = [
  ['RiskGate.check', 'ExposureBook.total', 'risk/gate.py:158'],
  ['OrderDesk.place', 'BookFeed.best', 'desk/order.py:41'],
  ['SizeRule.size', 'fair_fraction', 'risk/size.py:79'],
  ['SwarmBridge.ask', 'belief_score', 'swarm/bridge.py:12'],
  ['FillTrack.record', 'log_fill', 'core/fills.py:90'],
  ['BookFeed.on_tick', 'OrderDesk.wake', 'feed/book.py:33'],
  ['PnlBook.close', 'Ledger.append', 'core/pnl.py:87'],
  ['detect_gap', 'VolGuess.sigma', 'model/vol.py:44'],
] as const

export const AGENTS = ['@dawn_finch', '@slow_otter', '@brass_kite', '@inky_moth', '@tall_reed', '@quiet_lynx', '@paper_crow', '@salt_wren'] as const
export const ROLES = ['trend follower', 'news reader', 'whale watcher', 'mean reverter', 'macro analyst'] as const

/** 說的話，以及心情是好是壞 */
export const POSTS = [
  ['WRITES', 'Buyers keep refilling the same price', 1], ['LIKES', 'a post by @slow_otter', 1], ['REPLIES', 'Red candle, but nobody is selling into it', 1],
  ['WRITES', 'Data came in hot, I am stepping aside', -1], ['REPLIES', 'A big wallet just moved to the exchange', -1], ['WRITES', 'Third failed push at the same level', -1],
] as const

export const TITLES = { bad: ['hot print', 'long squeeze'], good: ['short squeeze', 'bid refill'] } as const
