import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { t } from '../i18n'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message)
    else navigate('/dashboard')
    setLoading(false)
  }

  return (
    <div className="max-w-sm mx-auto mt-10 p-6 bg-white dark:bg-slate rounded-2xl shadow-sm border border-slate/10 dark:border-mint/10">
      <h1 className="text-xl font-bold text-center mb-6">{t('page.login')}</h1>
      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">{t('auth.email')}</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full p-3 rounded-lg bg-mint/20 dark:bg-navy border border-slate/20 dark:border-mint/20 focus:outline-none focus:border-leaf"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">{t('auth.password')}</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full p-3 rounded-lg bg-mint/20 dark:bg-navy border border-slate/20 dark:border-mint/20 focus:outline-none focus:border-leaf"
          />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-lg bg-leaf text-navy font-bold disabled:opacity-50 transition-opacity"
        >
          {loading ? t('auth.loading') : t('auth.login')}
        </button>
      </form>
      <p className="text-center text-sm mt-6">
        {t('auth.noAccount')}{' '}
        <Link to="/register" className="text-leaf font-bold">{t('auth.register')}</Link>
      </p>
    </div>
  )
}