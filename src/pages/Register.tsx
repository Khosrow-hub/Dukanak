
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

export default function Register() {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const syntheticEmail = `${phone.trim()}@dukanak.local`

    const { data, error: authError } = await supabase.auth.signUp({
      email: syntheticEmail,
      password
    })

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    if (data.user) {
      // We send them to settings to complete their shop profile
      navigate('/settings')
    }
    setLoading(false)
  }

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white dark:bg-ink-dark rounded-xl shadow-sm border border-slate-mid/10">
      <h2 className="text-2xl font-bold mb-6 text-center">Create your shop</h2>
      
      {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}

      <form onSubmit={handleRegister} className="flex flex-col gap-4">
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
          placeholder="Create a password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Register'}
        </Button>
      </form>

      <p className="text-center mt-4 text-sm">
        Already have an account? <Link to="/login" className="text-lime-soft font-bold">Login here</Link>
      </p>
    </div>
  )
}