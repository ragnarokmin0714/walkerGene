import { InkSign } from '@/components/drafts/InkSign'
import { draftMetadata } from '@/lib/draft-metadata'
import './sign.css'

export const generateMetadata = () => draftMetadata('white', 'login')

export default function WhiteLoginPage() {
  return (
    <section aria-labelledby="login" className="white-page">
      <h1 className="white-title" id="login" lang="en">Login</h1>
      <InkSign />
    </section>
  )
}
