import { getLocale, getTranslations } from 'next-intl/server'
import type { Agent } from '@/content/early'

/** 塗黑的欄位；寬度只跟代號有關，看不出原本有幾個字 */
function Redaction({ code, label }: { code: string, label: string }) {
  const width = 5 + code.charCodeAt(0) * 7 % 4

  return (
    <span className="inline-block h-4 bg-foreground align-middle" style={{ width: `${width}rem` }}>
      <span className="sr-only">{label}</span>
    </span>
  )
}

/** 一位成員的檔案卡 */
export async function AgentFile({ agent }: { agent: Agent }) {
  const t = await getTranslations('chaser')
  const locale = await getLocale()

  return (
    <li className="grid content-start gap-4 border-t-4 border-hall bg-card p-6">
      <h3 className="text-2xl">{t('agent', { code: agent.code })}</h3>
      <dl className="grid grid-cols-[4rem_1fr] gap-x-4 gap-y-2">
        <dt className="text-muted-foreground">{t('name')}</dt>
        <dd><Redaction code={agent.code} label={t('redacted')} /></dd>
        <dt className="text-muted-foreground">{t('duty')}</dt>
        <dd>{agent.duty[locale]}</dd>
        <dt className="text-muted-foreground">{t('inception')}</dt>
        <dd>{t('inceptionDate')}</dd>
      </dl>
    </li>
  )
}
