import { getTranslations } from 'next-intl/server'

const SERVICES = ['customize', 'market', 'gallery'] as const

/** 當年的三項服務，現在全部歇業 */
export async function Services() {
  const t = await getTranslations('chaser')

  return (
    <ul className="border-t">
      {SERVICES.map((service) => (
        <li key={service} className="flex items-center justify-between gap-6 border-b py-4">
          <span className="text-xl text-muted-foreground line-through decoration-1">
            {t(`services.${service}`)}
          </span>
          <span className="border border-input px-3 py-0.5 text-sm text-muted-foreground">{t('closed')}</span>
        </li>
      ))}
    </ul>
  )
}
