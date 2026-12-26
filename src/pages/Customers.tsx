import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import { useShopStore } from '../store/useShopStore'

interface Order {
  id: string
  buyer_name: string
  buyer_phone: string
  city: string
  address: string
  total: number
  status: string
  created_at: string
}

interface Customer {
  phone: string
  name: string
  city: string
  orders: Order[]
  totalSpent: number
  lastOrder: string
}

export default function Customers() {
  const { shop } = useShopStore()
  const { t, i18n } = useTranslation()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedPhone, setSelectedPhone] = useState<string | null>(null)
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      if (!shop) return
      setLoading(true)
      const { data, error: loadError } = await supabase
        .from('orders')
        .select('id, buyer_name, buyer_phone, city, address, total, status, created_at')
        .eq('shop_id', shop.id)
        .order('created_at', { ascending: false })

      if (loadError) {
        setError(loadError.message)
        setLoading(false)
        return
      }

      const map: Record<string, Customer> = {}
      for (const o of data || []) {
        const key = o.buyer_phone.trim()
        if (!map[key]) {
          map[key] = {
            phone: key,
            name: o.buyer_name,
            city: o.city,
            orders: [],
            totalSpent: 0,
            lastOrder: o.created_at
          }
        }
        map[key].orders.push(o)
        map[key].totalSpent += Number(o.total)
        if (o.created_at > map[key].lastOrder) {
          map[key].lastOrder = o.created_at
        }
      }

      const list = Object.values(map).sort(
        (a, b) => new Date(b.lastOrder).getTime() - new Date(a.lastOrder).getTime()
      )
      setCustomers(list)
      setLoading(false)
    }

    load()
  }, [shop])

  const copyPhone = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone)
      setCopiedPhone(phone)
      setTimeout(() => setCopiedPhone(null), 2000)
    } catch {
      setError('Could not copy')
    }
  }

  const isRtl = i18n.language !== 'en'
  const tile = 'bg-white dark:bg-ink-dark rounded-2xl border border-slate-mid/15 shadow-sm p-4'

  const statusLabels: Record<string, string> = {
    new: t('status_new'),
    confirmed: t('status_confirmed'),
    delivered: t('status_delivered'),
    cancelled: t('status_cancelled')
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto">
        <p className="text-sm opacity-60">{t('loading')}...</p>
      </div>
    )
  }

  const selected = selectedPhone
    ? customers.find((c) => c.phone === selectedPhone) || null
    : null

  return (
    <div className="max-w-5xl mx-auto" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">{t('customers')}</h2>
        {selected && (
          <button
            onClick={() => setSelectedPhone(null)}
            className="text-xs text-lime-soft font-bold"
          >
            {t('back')}
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm">{error}</div>
      )}

      {customers.length === 0 ? (
        <div className={tile}>
          <p className="text-sm opacity-60">{t('no_customers')}</p>
        </div>
      ) : selected ? (
        <div className={tile}>
          <p className="text-lg font-bold">{selected.name}</p>
          <p className="text-sm opacity-70 mb-4">{selected.phone}</p>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
            <div className="border border-slate-mid/15 rounded-xl p-3">
              <p className="text-xs opacity-60">{t('customer_orders')}</p>
              <p className="text-lg font-bold">{selected.orders.length}</p>
            </div>
            <div className="border border-slate-mid/15 rounded-xl p-3">
              <p className="text-xs opacity-60">{t('total_spent')}</p>
              <p className="text-lg font-bold">{selected.totalSpent} {t('afn')}</p>
            </div>
            <div className="border border-slate-mid/15 rounded-xl p-3">
              <p className="text-xs opacity-60">{t('last_order')}</p>
              <p className="text-sm font-bold">{new Date(selected.lastOrder).toLocaleDateString()}</p>
            </div>
          </div>

          <p className="text-sm font-bold mb-2">{t('orders')}</p>
          <div className="flex flex-col gap-2">
            {selected.orders.map((o) => (
              <Link
                key={o.id}
                to={`/app/orders/${o.id}`}
                className="flex justify-between items-center border border-slate-mid/15 rounded-xl p-3 text-xs hover:bg-slate-mid/5"
              >
                <span>{new Date(o.created_at).toLocaleDateString()}</span>
                <span className="opacity-60">{statusLabels[o.status] || o.status}</span>
                <span className="font-bold">{o.total} {t('afn')}</span>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {customers.map((c) => (
            <div key={c.phone} className={`${tile} flex flex-col gap-2`}>
              <div className="flex justify-between items-start gap-2">
                <div>
                  <p className="font-bold">{c.name}</p>
                  <p className="text-xs opacity-60">{c.phone}</p>
                </div>
                <button
                  onClick={() => copyPhone(c.phone)}
                  className="text-xs bg-slate-mid/10 rounded-lg px-2 py-1"
                >
                  {copiedPhone === c.phone ? t('copied') : t('copy_phone')}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <p className="opacity-60">{t('customer_orders')}</p>
                  <p className="font-bold">{c.orders.length}</p>
                </div>
                <div>
                  <p className="opacity-60">{t('total_spent')}</p>
                  <p className="font-bold">{c.totalSpent} {t('afn')}</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedPhone(c.phone)}
                className="text-xs text-lime-soft font-bold text-start mt-1"
              >
                {t('view_orders')}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}