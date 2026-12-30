'use client'

import { useTranslations } from 'next-intl'
import { VersionSwitch } from '@/components/restored/VersionSwitch'
import { setWhiteVersion, useWhiteVersion, type WhiteVersion } from '@/lib/preferences'

const VERSIONS: readonly WhiteVersion[] = ['light', 'paper']

/** 素白行跡的兩個版本：關了燈看光，或開著燈看紙；下次來還是同一個 */
export function WhiteSwitch() {
  const t = useTranslations('drafts.white')

  return (
    <VersionSwitch
      label={t('version')}
      options={VERSIONS.map((value) => ({ value, label: t(`versions.${value}`) }))}
      value={useWhiteVersion()}
      onPick={setWhiteVersion}
    />
  )
}
