
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useShopStore } from '../store/useShopStore'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

export default function Login() {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const fetchShop = useShopStore((state) => state.fetchShop)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const cleanPhone = phone.trim().replace(/[^0-9]/g, '')
    const syntheticEmail = `${cleanPhone}@dukanak.app`

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: syntheticEmail,
      password
    })

    if (authError) {
      setError('Phone number or password is incorrect')
      setLoading(false)
      return
    }

    if (data.user) {
      await fetchShop(data.user.id)
      navigate('/dashboard')
    }
    setLoading(false)
  }

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white dark:bg-ink-dark rounded-xl shadow-sm border border-slate-mid/10">
      <h2 className="text-2xl font-bold mb-6 text-center">Login to Dukanak</h2>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}

      <form onSubmit={handleLogin} className="flex flex-col gap-4">
        <Input
          label="Phone Number"
          type="tel"
          placeholder="93700123456"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
        <Input
          label="Password"
          type="password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </Button>
      </form>

      <p className="text-center mt-4 text-sm">
        Do not have an account? <Link to="/register" className="text-lime-soft font-bold">Register here</Link>
      </p>
    </div>
  )
}