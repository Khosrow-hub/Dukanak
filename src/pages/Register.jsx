import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { t } from '../i18n'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [shopName, setShopName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleRegister(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data: authData, error: authError } = await supabase.auth.signUp({ email, password })
    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    if (authData.user) {
      const { error: shopError } = await supabase.from('shops').insert({
        owner_id: authData.user.id,
        shop_name: shopName
      })
      if (shopError) setError(shopError.message)
      else navigate('/dashboard')
    }
    setLoading(false)
  }

  return (
    <div className="max-w-sm mx-auto mt-10 p-6 bg-white dark:bg-slate rounded-2xl shadow-sm border border-slate/10 dark:border-mint/10">
      <h1 className="text-xl font-bold text-center mb-6">{t('page.register')}</h1>
      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">{t('auth.shopName')}</label>
          <input
            type="text"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            required
            className="w-full p-3 rounded-lg bg-mint/20 dark:bg-navy border border-slate/20 dark:border-mint/20 focus:outline-none focus:border-leaf"
          />
        </div>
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
            minLength={6}
            className="w-full p-3 rounded-lg bg-mint/20 dark:bg-navy border border-slate/20 dark:border-mint/20 focus:outline-none focus:border-leaf"
          />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-lg bg-leaf text-navy font-bold disabled:opacity-50 transition-opacity"
        >
          {loading ? t('auth.loading') : t('auth.register')}
        </button>
      </form>
      <p className="text-center text-sm mt-6">
        {t('auth.hasAccount')}{' '}
        <Link to="/login" className="text-leaf font-bold">{t('auth.login')}</Link>
      </p>
    </div>
  )
}