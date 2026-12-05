import { useState, useEffect } from 'react'
import { useShop } from '../context/ShopContext'
import { supabase } from '../lib/supabase'
import { t } from '../i18n'

export default function ShopSettings() {
  const { shop, setShop } = useShop()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [city, setCity] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [wallet, setWallet] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (shop) {
      setName(shop.shop_name || '')
      setDescription(shop.description || '')
      setCity(shop.city || '')
      setWhatsapp(shop.whatsapp_number || '')
      setWallet(shop.wallet_number || '')
    }
  }, [shop])

  async function handleSave(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const { data, error } = await supabase
      .from('shops')
      .update({
        shop_name: name,
        description,
        city,
        whatsapp_number: whatsapp,
        wallet_number: wallet
      })
      .eq('id', shop.id)
      .select()
      .single()

    if (error) {
      setMessage(t('settings.updateError'))
    } else {
      setShop(data)
      setMessage(t('settings.success'))
    }
    setLoading(false)
  }

  if (!shop) {
    return (
      <div className="p-4 text-center text-slate/60 dark:text-mint/60">
        {t('auth.loading')}
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-xl font-bold mb-6">{t('page.settings')}</h1>
      
      <form onSubmit={handleSave} className="space-y-4 bg-white dark:bg-slate p-6 rounded-2xl shadow-sm border border-slate/10 dark:border-mint/10">
        <div>
          <label className="block text-sm mb-1 font-bold">{t('auth.shopName')}</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full p-3 rounded-lg bg-mint/20 dark:bg-navy border border-slate/20 dark:border-mint/20 focus:outline-none focus:border-leaf"
          />
        </div>

        <div>
          <label className="block text-sm mb-1 font-bold">{t('settings.description')}</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder={t('settings.placeholderDesc')}
            className="w-full p-3 rounded-lg bg-mint/20 dark:bg-navy border border-slate/20 dark:border-mint/20 focus:outline-none focus:border-leaf resize-none"
          />
        </div>

        <div>
          <label className="block text-sm mb-1 font-bold">{t('settings.city')}</label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder={t('settings.placeholderCity')}
            className="w-full p-3 rounded-lg bg-mint/20 dark:bg-navy border border-slate/20 dark:border-mint/20 focus:outline-none focus:border-leaf"
          />
        </div>

        <div>
          <label className="block text-sm mb-1 font-bold">{t('settings.whatsapp')}</label>
          <input
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder={t('settings.placeholderPhone')}
            className="w-full p-3 rounded-lg bg-mint/20 dark:bg-navy border border-slate/20 dark:border-mint/20 focus:outline-none focus:border-leaf"
          />
        </div>

        <div>
          <label className="block text-sm mb-1 font-bold">{t('settings.wallet')}</label>
          <input
            type="text"
            value={wallet}
            onChange={(e) => setWallet(e.target.value)}
            placeholder={t('settings.placeholderPhone')}
            className="w-full p-3 rounded-lg bg-mint/20 dark:bg-navy border border-slate/20 dark:border-mint/20 focus:outline-none focus:border-leaf"
          />
        </div>

        {message && (
          <p className={`text-sm text-center p-2 rounded-lg ${message === t('settings.success') ? 'bg-leaf/20 text-navy dark:text-mint' : 'bg-red-100 text-red-600'}`}>
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-lg bg-leaf text-navy font-bold disabled:opacity-50 transition-opacity mt-2"
        >
          {loading ? t('auth.loading') : t('settings.save')}
        </button>
      </form>
    </div>
  )
}