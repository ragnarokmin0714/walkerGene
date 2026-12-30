import { CutLetters } from '@/components/drafts/CutLetters'
import { DialLogin } from '@/components/drafts/DialLogin'
import { draftMetadata } from '@/lib/draft-metadata'
import './dial.css'

export const generateMetadata = () => draftMetadata('red', 'login')

export default function RedLoginPage() {
  return (
    <section aria-label="Login" className="red-page red-login">
      <div className="red-shard red-login-title" data-lock="LOGIN"><CutLetters as="h1">LOGIN</CutLetters></div>
      <DialLogin />
    </section>
  )
}
