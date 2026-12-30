import { getLocale } from 'next-intl/server'
import { ChalkAnswers } from '@/components/drafts/ChalkAnswers'
import { CutLetters } from '@/components/drafts/CutLetters'
import { DRAFT_QUESTIONS } from '@/content/draft-questions'
import { draftMetadata } from '@/lib/draft-metadata'
import '../board.css'
import './chalk.css'

export const generateMetadata = () => draftMetadata('red', 'qa')

export default async function RedQuestionsPage() {
  return (
    <section aria-label="Q&A" className="red-page red-daily red-questions">
      <div className="red-shard red-daily-title" data-lock="Q&A"><CutLetters as="h1">Q&A</CutLetters></div>
      <ChalkAnswers items={DRAFT_QUESTIONS.red[await getLocale()]} />
    </section>
  )
}
