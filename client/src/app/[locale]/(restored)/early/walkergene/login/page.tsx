import { getTranslations } from 'next-intl/server'
import { Reveal } from '@/components/personal/Reveal'
import { InkSmoke } from '@/effects/ink-smoke'
import { personalMetadata } from '@/lib/personal-metadata'

export const generateMetadata = () => personalMetadata('login/', 'Login')

/** 登入：整張表單停用，打不了字，也不會送出任何東西 */
export default async function LoginPage() {
  const t = await getTranslations('restored')

  return (
    <Reveal className="wg-login">
      <div aria-hidden="true" className="absolute inset-0"><InkSmoke label="" params={{ density: 1.2 }} /></div>
      <form aria-describedby="exhibit-note" data-fx="zoom-in">
        <fieldset disabled>
          <h1 className="wg-title">Login to Walker Gene</h1>
          <label>Email<input placeholder="Enter your email" type="text" /></label>
          <label>Password<input placeholder="Enter your password" type="text" /></label>
          <label className="wg-remember"><input type="checkbox" defaultChecked /> Remember Me</label>
          <button type="button">Login</button>
          <p>Don’t have an account? <span>Sign up</span></p>
          <p><span>Forgot password?</span></p>
        </fieldset>
      </form>
      <p className="relative bg-[#0b1114] px-3 py-2 font-sans text-sm text-white" id="exhibit-note">
        {t('inertForm')}
      </p>
    </Reveal>
  )
}
