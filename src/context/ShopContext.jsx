import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { defaultLang } from '../i18n'

const ShopContext = createContext(null)

export function ShopProvider({ children }) {
  const [user, setUser] = useState(null)
  const [shop, setShop] = useState(null)
  const [lang, setLang] = useState(defaultLang)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchShop(session.user.id)
      else setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchShop(session.user.id)
      else {
        setShop(null)
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function fetchShop(userId) {
    const { data, error } = await supabase
      .from('shops')
      .select('*')
      .eq('owner_id', userId)
      .single()

    if (!error && data) setShop(data)
    setLoading(false)
  }

  const value = { user, shop, setShop, lang, setLang, loading }
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  return useContext(ShopContext)
}