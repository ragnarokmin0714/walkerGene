import { getFormatter, getTranslations } from 'next-intl/server'
import { WORKS } from '@/content/works'
import { Link } from '@/i18n/navigation'
import { HALLS, hallHref } from '@/lib/halls'
import { latestProject } from '@/lib/stats'
import { PlanMap } from './PlanMap'

/** 館內平面圖：四個展區的入口 */
export async function FloorPlan() {
  const t = await getTranslations()
  const format = await getFormatter()
  const latest = latestProject()
  const latestName = WORKS.find((work) => work.slug === latest.slug)?.name ?? latest.slug

  return (
    <section className="wall grid items-center gap-x-16 gap-y-10 pt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]" data-slot="floor-plan">
      <PlanMap className="mx-auto w-full max-w-[26rem] lg:order-last" />
      <div className="grid gap-6">
        <h2 className="text-4xl">{t('home.planTitle')}</h2>
        <p className="text-muted-foreground">{t('home.planLead')}</p>
        <ul className="border-t">
          {HALLS.map((hall) => (
            <li key={hall} className="border-b" data-hall={hall}>
              <Link className="group grid gap-1 py-5" href={hallHref(hall)}>
                <span className="font-heading text-2xl font-bold text-hall">{t(`nav.${hall}`)}</span>
                <span className="group-hover:underline group-hover:decoration-hall group-hover:underline-offset-4">
                  {t(`halls.${hall}`)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">
          {t('home.latest', {
            name: latestName,
            date: format.dateTime(new Date(latest.last), { dateStyle: 'long' }),
          })}
        </p>
      </div>
    </section>
  )
}
