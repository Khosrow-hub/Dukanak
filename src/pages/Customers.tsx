import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import { useShopStore } from '../store/useShopStore'

interface CustomerRow {
  id: string
  shop_id: string
  phone: string
  name: string
  city: string | null
  address: string | null
  notes: string | null
  tags: string[] | null
  order_count: number
  total_spent: number
  first_order_at: string | null
  last_order_at: string | null
}

interface Order {
  id: string
  buyer_phone: string
  created_at: string
  status: string
  total: number
}

export default function Customers() {
  const { shop } = useShopStore()
  const { t, i18n } = useTranslation()
  const [customers, setCustomers] = useState<CustomerRow[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null)
  const [editNotes, setEditNotes] = useState('')
  const [editTags, setEditTags] = useState('')
  const [saving, setSaving] = useState(false)

  const load = async () => {
    if (!shop) return
    setLoading(true)
    setError('')

    const { data: custData, error: custError } = await supabase
      .from('customers')
      .select('*')
      .eq('shop_id', shop.id)
      .order('last_order_at', { ascending: false })

    if (custError) {
      setError(custError.message)
      setLoading(false)
      return
    }

    const { data: orderData } = await supabase
      .from('orders')
      .select('id, buyer_phone, created_at, status, total')
      .eq('shop_id', shop.id)
      .order('created_at', { ascending: false })

    setCustomers(custData || [])
    setOrders(orderData || [])
    setLoading(false)
  }

  useEffect(() => {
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

  const openCustomer = (c: CustomerRow) => {
    setSelectedId(c.id)
    setEditNotes(c.notes || '')
    setEditTags((c.tags || []).join(', '))
  }

  const saveCustomer = async () => {
    if (!selectedId) return
    setSaving(true)
    setError('')

    const tags = editTags
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const { error: updateError } = await supabase
      .from('customers')
      .update({ notes: editNotes.trim() || null, tags })
      .eq('id', selectedId)

    if (updateError) {
      setError(updateError.message)
    } else {
      await load()
    }
    setSaving(false)
  }

  const statusLabels: Record<string, string> = {
    new: t('status_new'),
    confirmed: t('status_confirmed'),
    processing: t('status_processing'),
    shipped: t('status_shipped'),
    delivered: t('status_delivered'),
    cancelled: t('status_cancelled')
  }

  const isRtl = i18n.language !== 'en'
  const tile = 'bg-white dark:bg-ink-dark rounded-2xl border border-slate-mid/15 shadow-sm p-4'

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto">
        <p className="text-sm opacity-60">{t('loading')}...</p>
      </div>
    )
  }

  const selected = selectedId ? customers.find((c) => c.id === selectedId) || null : null

  const selectedOrders = selected
    ? orders.filter(
        (o) =>
          o.buyer_phone.replace(/[^0-9]/g, '') ===
          selected.phone.replace(/[^0-9]/g, '')
      )
    : []

  return (
    <div className="max-w-5xl mx-auto" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">{t('customers')}</h2>
        {selected && (
          <button
            onClick={() => setSelectedId(null)}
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
        <div className="flex flex-col gap-3">
          <div className={tile}>
            <p className="text-lg font-bold">{selected.name}</p>
            <p className="text-sm opacity-70 mb-4">{selected.phone}</p>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
              <div className="border border-slate-mid/15 rounded-xl p-3">
                <p className="text-xs opacity-60">{t('customer_orders')}</p>
                <p className="text-lg font-bold">{selected.order_count}</p>
              </div>
              <div className="border border-slate-mid/15 rounded-xl p-3">
                <p className="text-xs opacity-60">{t('total_spent')}</p>
                <p className="text-lg font-bold">{selected.total_spent} {t('afn')}</p>
              </div>
              <div className="border border-slate-mid/15 rounded-xl p-3">
                <p className="text-xs opacity-60">{t('last_order')}</p>
                <p className="text-sm font-bold">
                  {selected.last_order_at ? new Date(selected.last_order_at).toLocaleDateString() : '-'}
                </p>
              </div>
            </div>

            <div className="border-t border-slate-mid/10 pt-3 flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium opacity-70">Notes</label>
                <textarea
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl border border-slate-mid/20 bg-white dark:bg-slate-mid text-slate-mid dark:text-lime-pale text-sm"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium opacity-70">Tags (comma separated)</label>
                <input
                  value={editTags}
                  onChange={(e) => setEditTags(e.target.value)}
                  placeholder="vip, clothes, kabul"
                  className="w-full px-3 py-2 rounded-xl border border-slate-mid/20 bg-white dark:bg-slate-mid text-slate-mid dark:text-lime-pale text-sm"
                />
              </div>
              <button
                onClick={saveCustomer}
                disabled={saving}
                className="text-xs px-3 py-1.5 rounded-lg bg-lime-soft text-ink-dark font-bold self-start"
              >
                {saving ? t('saving') : 'Save customer'}
              </button>
            </div>
          </div>

          <div className={tile}>
            <p className="text-sm font-bold mb-2">{t('orders')}</p>
            <div className="flex flex-col gap-2">
              {selectedOrders.map((o) => (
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
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {customers.map((c) => (
            <div key={c.id} className={`${tile} flex flex-col gap-2`}>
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
                  <p className="font-bold">{c.order_count}</p>
                </div>
                <div>
                  <p className="opacity-60">{t('total_spent')}</p>
                  <p className="font-bold">{c.total_spent} {t('afn')}</p>
                </div>
              </div>

              {(c.tags && c.tags.length > 0) && (
                <div className="flex flex-wrap gap-1">
                  {c.tags.map((tag) => (
                    <span key={tag} className="text-[10px] bg-slate-mid/10 rounded-full px-2 py-0.5">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <button
                onClick={() => openCustomer(c)}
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