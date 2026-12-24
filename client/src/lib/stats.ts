import report from '@/content/stats.json'

/** 由 server/jobs/collect_stats.py 產生的單一專案統計 */
export interface ProjectStats {
  slug: string
  first: string
  last: string
  commits: number
  releases: number
  latest: string | null
  tests: number
  lines: Partial<Record<string, number>>
  kinds: Partial<Record<string, number>>
  weekly: number[]
  growth: number[]
}

export const PROJECTS: readonly ProjectStats[] = report.projects
export const WEEKS: readonly string[] = report.weeks
export const GENERATED: string = report.generated

export const findStats = (slug: string): ProjectStats | undefined =>
  PROJECTS.find((project) => project.slug === slug)

const add = (total: number, value: number | undefined) => total + (value ?? 0)

export const totalLines = ({ lines }: ProjectStats): number => Object.values(lines).reduce(add, 0)

export const sum = (values: readonly number[]): number => values.reduce(add, 0)

/** 最近還有動靜的專案 */
export const latestProject = (): ProjectStats =>
  PROJECTS.reduce((latest, project) => (project.last > latest.last ? project : latest))
