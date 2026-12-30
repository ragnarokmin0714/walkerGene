import { getLocale, getTranslations } from 'next-intl/server'
import { LoopVideo } from '@/components/media/LoopVideo'
import { Picture } from '@/components/media/Picture'
import { COMMANDS, MODULES, SPELLS } from '@/content/board'
import type { Work } from '@/content/types'
import { AdVeil } from '@/effects/ad-veil'
import { BezierDesk } from '@/effects/bezier-desk'
import { MemoryScan } from '@/effects/memory-scan'
import { ModuleRun } from '@/effects/module-run'
import { ResumeBars } from '@/effects/resume-bars'
import { SpellCheck } from '@/effects/spell-check'
import { KindBars } from './KindBars'

const CLIPS = ['clip-01.mp4', 'clip-02.mp4', 'clip-03.mp4', 'clip-04.mp4'] as const

/** 每件作品在牆上做的事。還沒有專屬特效的作品放它的第一張圖 */
export async function PanelContent({ work: { slug, images } }: { work: Work }) {
  const t = await getTranslations('wall')
  const locale = await getLocale()

  switch (slug) {
    case 'borrowborne': return (
      <SpellCheck
        label={t('borrowborne.label')}
        params={{ spells: SPELLS, labels: { file: 'room_01.rs', steps: [t('borrowborne.write'), t('borrowborne.compile'), t('borrowborne.open')], passed: t('borrowborne.passed') } }}
      />
    )
    case 'graphicgene': return <BezierDesk className="touch-pan-y" label={t('graphicgene.label')} params={{ file: 'walkergene.svg' }} />
    case 'chonkgene': return (
      <>
        <LoopVideo alt={images[0].alt[locale]} className="h-auto w-full" id="chonkgene-hero" />
        <KindBars slug={slug} />
      </>
    )
    case 'gamegene': return (
      <MemoryScan
        label={t('gamegene.label')}
        params={{ labels: { value: t('gamegene.value'), scan: t.raw('gamegene.scan') as string, found: t('gamegene.found'), locked: t('gamegene.locked') } }}
      />
    )
    case 'reelgene': return (
      <ResumeBars
        label={t('reelgene.label')}
        params={{ names: CLIPS, labels: { online: t('reelgene.online'), offline: t('reelgene.offline'), resume: t.raw('reelgene.resume') as string, done: t('reelgene.done') } }}
      />
    )
    case 'glassblock': return <AdVeil label={t('glassblock.label')} params={{ labels: { ad: t('glassblock.ad'), count: t.raw('glassblock.count') as string } }} />
    case 'dotfiles': return (
      <ModuleRun
        label={t('dotfiles.label')}
        params={{
          modules: MODULES,
          commands: COMMANDS,
          labels: {
            results: [t('dotfiles.wouldRun'), t('dotfiles.changed'), t('dotfiles.same')],
            summary: [t('dotfiles.previewed'), t.raw('dotfiles.installed') as string, t.raw('dotfiles.again') as string],
          },
        }}
      />
    )
    default: return <Picture alt={images[0].alt[locale]} id={images[0].id} sizes="(min-width: 64rem) 25vw, 92vw" />
  }
}
