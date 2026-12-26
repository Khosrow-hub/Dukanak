import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import LanguageToggle from '../components/LanguageToggle'

export default function ResetPassword() {
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error: updateError } = await supabase.auth.updateUser({ password })

    if (updateError) {
      setError(updateError.message)
      setLoading(false)
      return
    }

    navigate('/app/dashboard')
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

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label={t('new_password')}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button type="submit" disabled={loading}>
          {loading ? t('saving') : t('save_password')}
        </Button>
      </form>
    </div>
  )
}