import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'

interface ShopRow {
  id: string
  shop_name: string
  city: string
  plan: string
  plan_expires_at: string | null
  is_suspended: boolean
}

interface PaymentRow {
  id: string
  shop_id: string
  plan: string
  amount: number
  reference: string
  status: string
  created_at: string
}

export default function Admin() {
  const { i18n } = useTranslation()
  const [shops, setShops] = useState<ShopRow[]>([])
  const [payments, setPayments] = useState<PaymentRow[]>([])
  const [orderCount, setOrderCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [shopNames, setShopNames] = useState<Record<string, string>>({})

  const load = async () => {
    setLoading(true)
    setError('')

    const { data: shopData, error: shopError } = await supabase
      .from('shops')
      .select('id, shop_name, city, plan, plan_expires_at, is_suspended')
      .order('created_at', { ascending: false })

    if (shopError) {
      setError(shopError.message)
      setLoading(false)
      return
    }

    const list = shopData || []
    setShops(list)

    const names: Record<string, string> = {}
    list.forEach((s) => { names[s.id] = s.shop_name })
    setShopNames(names)

    const { count: oCount } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
    setOrderCount(oCount || 0)

    const { data: payData } = await supabase
      .from('subscription_payments')
      .select('*')
      .order('created_at', { ascending: false })
    setPayments(payData || [])

    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const toggleSuspend = async (shop: ShopRow) => {
    const { error: updateError } = await supabase
      .from('shops')
      .update({ is_suspended: !shop.is_suspended })
      .eq('id', shop.id)

    if (updateError) {
      setError(updateError.message)
    } else {
      setShops((prev) =>
        prev.map((s) =>
          s.id === shop.id ? { ...s, is_suspended: !s.is_suspended } : s
        )
      )
    }
  }

  const approvePayment = async (p: PaymentRow) => {
    const shop = shops.find((s) => s.id === p.shop_id)
    if (!shop) return

    const now = new Date()
    const base = shop.plan_expires_at && new Date(shop.plan_expires_at) > now
      ? new Date(shop.plan_expires_at)
      : now
    base.setMonth(base.getMonth() + 1)

    const { error: shopError } = await supabase
      .from('shops')
      .update({ plan: p.plan, plan_expires_at: base.toISOString() })
      .eq('id', p.shop_id)

    if (shopError) {
      setError(shopError.message)
      return
    }

    const { error: payError } = await supabase
      .from('subscription_payments')
      .update({ status: 'approved', reviewed_at: new Date().toISOString() })
      .eq('id', p.id)

    if (payError) {
      setError(payError.message)
    } else {
      setPayments((prev) =>
        prev.map((x) => (x.id === p.id ? { ...x, status: 'approved' } : x))
      )
      setShops((prev) =>
        prev.map((s) =>
          s.id === p.shop_id
            ? { ...s, plan: p.plan, plan_expires_at: base.toISOString() }
            : s
        )
      )
    }
  }

  const rejectPayment = async (p: PaymentRow) => {
    const { error: payError } = await supabase
      .from('subscription_payments')
      .update({ status: 'rejected', reviewed_at: new Date().toISOString() })
      .eq('id', p.id)

    if (payError) {
      setError(payError.message)
    } else {
      setPayments((prev) =>
        prev.map((x) => (x.id === p.id ? { ...x, status: 'rejected' } : x))
      )
    }
  }

  const isRtl = i18n.language !== 'en'
  const tile = 'bg-white dark:bg-ink-dark rounded-2xl border border-slate-mid/15 shadow-sm p-4'

  const pending = payments.filter((p) => p.status === 'pending')

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto">
        <p className="text-sm opacity-60">Loading...</p>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto" dir={isRtl ? 'rtl' : 'ltr'}>
      <h2 className="text-2xl font-bold mb-4">Admin</h2>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm">{error}</div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <div className={tile}>
          <p className="text-xs opacity-60">Shops</p>
          <p className="text-2xl font-bold mt-1">{shops.length}</p>
        </div>
        <div className={tile}>
          <p className="text-xs opacity-60">Orders</p>
          <p className="text-2xl font-bold mt-1">{orderCount}</p>
        </div>
        <div className={tile}>
          <p className="text-xs opacity-60">Active shops</p>
          <p className="text-2xl font-bold mt-1">{shops.filter((s) => !s.is_suspended).length}</p>
        </div>
        <div className={tile}>
          <p className="text-xs opacity-60">Pending payments</p>
          <p className="text-2xl font-bold mt-1">{pending.length}</p>
        </div>
      </div>

      <div className={`${tile} mb-4`}>
        <p className="text-sm font-bold mb-3">Pending payments</p>
        {pending.length === 0 ? (
          <p className="text-xs opacity-60">No pending payments.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {pending.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 border border-slate-mid/15 rounded-xl p-3 text-xs">
                <span className="font-bold">{shopNames[p.shop_id] || p.shop_id.slice(0, 8)}</span>
                <span>{p.plan}</span>
                <span>{p.amount} AFN</span>
                <span className="opacity-60">{p.reference}</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => approvePayment(p)}
                    className="px-3 py-1 rounded-lg bg-lime-soft text-ink-dark font-bold"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => rejectPayment(p)}
                    className="px-3 py-1 rounded-lg bg-red-400 text-white font-bold"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={tile}>
        <p className="text-sm font-bold mb-3">All shops</p>
        <div className="flex flex-col gap-2">
          {shops.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 border border-slate-mid/15 rounded-xl p-3 text-xs">
              <div>
                <p className="font-bold">{s.shop_name}</p>
                <p className="opacity-60">{s.city}</p>
              </div>
              <span className="uppercase font-medium">{s.plan}</span>
              <span className="opacity-60">
                {s.plan_expires_at ? new Date(s.plan_expires_at).toLocaleDateString() : 'no expiry'}
              </span>
              <span className={`font-bold ${s.is_suspended ? 'text-red-600' : 'text-lime-soft'}`}>
                {s.is_suspended ? 'Suspended' : 'Active'}
              </span>
              <button
                onClick={() => toggleSuspend(s)}
                className="px-3 py-1 rounded-lg bg-slate-mid text-lime-pale font-bold"
              >
                {s.is_suspended ? 'Reactivate' : 'Suspend'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}