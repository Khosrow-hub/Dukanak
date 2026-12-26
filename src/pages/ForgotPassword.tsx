import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import LanguageToggle from '../components/LanguageToggle'

export default function ForgotPassword() {
  const { t, i18n } = useTranslation()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    const redirectTo = `${window.location.origin}/app/reset-password`

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo
    })

    if (resetError) {
      setError(resetError.message)
    } else {
      setMessage(t('reset_link_sent'))
    }
    setLoading(false)
  }

  const isRtl = i18n.language !== 'en'

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white dark:bg-ink-dark rounded-2xl shadow-sm border border-slate-mid/15" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex justify-end mb-4">
        <LanguageToggle />
      </div>
      <h2 className="text-2xl font-bold mb-6 text-center">{t('reset_password')}</h2>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}
      {message && <div className="bg-lime-soft text-ink-dark p-3 rounded-lg mb-4 text-sm">{message}</div>}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label={t('email')}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Button type="submit" disabled={loading}>
          {loading ? t('saving') : t('send_reset_link')}
        </Button>
      </form>

      <p className="text-center mt-4 text-sm">
        <Link to="/app/login" className="text-lime-soft font-bold">{t('login_here')}</Link>
      </p>
    </div>
  )
}