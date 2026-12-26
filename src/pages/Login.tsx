import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import { useShopStore } from '../store/useShopStore'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import LanguageToggle from '../components/LanguageToggle'

export default function Login() {
  const { t, i18n } = useTranslation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const fetchShop = useShopStore((state) => state.fetchShop)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    })

    if (authError) {
      setError('Email or password is incorrect')
      setLoading(false)
      return
    }

    if (data.user) {
      await fetchShop(data.user.id)
      navigate('/app/dashboard')
    }
    setLoading(false)
  }

  const isRtl = i18n.language !== 'en'

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white dark:bg-ink-dark rounded-2xl shadow-sm border border-slate-mid/15" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex justify-end mb-4">
        <LanguageToggle />
      </div>

      <h2 className="text-2xl font-bold mb-6 text-center">{t('login_to_dukanak')}</h2>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}

      <form onSubmit={handleLogin} className="flex flex-col gap-4">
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
          {loading ? t('logging_in') : t('login')}
        </Button>
      </form>

      <p className="text-center mt-3 text-sm">
        <Link to="/app/forgot-password" className="text-lime-soft font-bold">
          {t('forgot_password')}
        </Link>
      </p>

      <p className="text-center mt-2 text-sm">
        {t('no_account')} <Link to="/app/register" className="text-lime-soft font-bold">{t('register_here')}</Link>
      </p>
    </div>
  )
}