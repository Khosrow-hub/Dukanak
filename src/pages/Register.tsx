import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import LanguageToggle from '../components/LanguageToggle'

export default function Register() {
  const { t, i18n } = useTranslation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data, error: authError } = await supabase.auth.signUp({
      email: email.trim(),
      password
    })

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    if (data.user) {
      navigate('/app/settings')
    }
    setLoading(false)
  }

  const isRtl = i18n.language !== 'en'

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white dark:bg-ink-dark rounded-2xl shadow-sm border border-slate-mid/15" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex justify-end mb-4">
        <LanguageToggle />
      </div>

      <h2 className="text-2xl font-bold mb-6 text-center">{t('create_your_shop')}</h2>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}

      <form onSubmit={handleRegister} className="flex flex-col gap-4">
        <Input
          label={t('email')}
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label={t('password')}
          type="password"
          placeholder={t('password')}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button type="submit" disabled={loading}>
          {loading ? t('creating_account') : t('register')}
        </Button>
      </form>

      <p className="text-center mt-4 text-sm">
        {t('already_have_account')} <Link to="/app/login" className="text-lime-soft font-bold">{t('login_here')}</Link>
      </p>
    </div>
  )
}