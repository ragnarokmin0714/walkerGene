import { getLocale } from 'next-intl/server'
import { InkSlips } from '@/components/drafts/InkSlips'
import { DRAFT_QUESTIONS } from '@/content/draft-questions'
import { draftMetadata } from '@/lib/draft-metadata'
import './slips.css'

export const generateMetadata = () => draftMetadata('white', 'qa')

export default async function WhiteQuestionsPage() {
  return (
    <section aria-labelledby="questions" className="white-page">
      <h1 className="white-title" id="questions" lang="en">Q&A</h1>
      <InkSlips items={DRAFT_QUESTIONS.white[await getLocale()]} />
    </section>
  )
}
