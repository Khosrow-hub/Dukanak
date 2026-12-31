import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import { useShopStore } from '../store/useShopStore'

interface Order {
  id: string
  shop_id: string
  buyer_name: string
  buyer_phone: string
  city: string
  address: string
  notes: string | null
  payment_method: string
  status: string
  total: number
  created_at: string
}

interface OrderItem {
  id: string
  order_id: string
  product_name_snapshot: string
  price_snapshot: number
  quantity: number
}

interface LowStockProduct {
  id: string
  name: string
  stock_quantity: number
}

const DAY_KEYS = ['day_sun', 'day_mon', 'day_tue', 'day_wed', 'day_thu', 'day_fri', 'day_sat']

type RangeKey = 'today' | '7d' | '30d' | 'all'

function localDateKey(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function Dashboard() {
  const { shop, effectivePlan } = useShopStore()
  const { t, i18n } = useTranslation()
  const [orders, setOrders] = useState<Order[]>([])
  const [itemsByOrder, setItemsByOrder] = useState<Record<string, OrderItem[]>>({})
  const [productCount, setProductCount] = useState(0)
  const [lowStock, setLowStock] = useState<LowStockProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [range, setRange] = useState<RangeKey>('7d')

  const load = async () => {
    if (!shop) return
    setLoading(true)
    setError('')

    const { count: pCount } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('shop_id', shop.id)
    setProductCount(pCount || 0)

    const { data: lowData } = await supabase
      .from('products')
      .select('id, name, stock_quantity')
      .eq('shop_id', shop.id)
      .lt('stock_quantity', 5)
      .order('stock_quantity', { ascending: true })
    setLowStock(lowData || [])

    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('shop_id', shop.id)
      .order('created_at', { ascending: false })

    if (orderError) {
      setError(orderError.message)
      setLoading(false)
      return
    }

    const ordersList = orderData || []
    setOrders(ordersList)

    if (ordersList.length > 0) {
      const ids = ordersList.map((o) => o.id)
      const { data: itemData, error: itemError } = await supabase
        .from('order_items')
        .select('*')
        .in('order_id', ids)

      if (itemError) {
        setError(itemError.message)
      } else {
        const grouped: Record<string, OrderItem[]> = {}
        for (const item of itemData || []) {
          if (!grouped[item.order_id]) grouped[item.order_id] = []
          grouped[item.order_id].push(item)
        }
        setItemsByOrder(grouped)
      }
    }

    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [shop])

  const updateStatus = async (orderId: string, status: string) => {
    if (status === 'cancelled') {
      const { error: rpcError } = await supabase.rpc('cancel_order', { p_order_id: orderId })
      if (rpcError) {
        setError(rpcError.message)
        return
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      )
      load()
      return
    }

    const { error: updateError } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)

    if (updateError) {
      setError(updateError.message)
    } else {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      )
    }
  }

  const exportCsv = () => {
    const headers = [
      'Order ID',
      'Date',
      'Buyer',
      'Phone',
      'City',
      'Address',
      'Notes',
      'Payment',
      'Status',
      'Items',
      'Total AFN'
    ]

    const escape = (val: string) => {
      let s = String(val ?? '').replace(/"/g, '""')
      if (/^[=+\-@]/.test(s)) {
        s = "'" + s
      }
      return `"${s}"`
    }

    const rows = orders.map((o) => {
      const items = (itemsByOrder[o.id] || [])
        .map((it) => `${it.product_name_snapshot} x${it.quantity} (${it.price_snapshot * it.quantity})`)
        .join('; ')
      return [
        o.id.slice(0, 8),
        new Date(o.created_at).toLocaleString(),
        o.buyer_name,
        o.buyer_phone,
        o.city,
        o.address,
        o.notes || '',
        o.payment_method,
        o.status,
        items,
        String(o.total)
      ]
        .map(escape)
        .join(',')
    })

    const csv = [headers.map(escape).join(','), ...rows].join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${shop?.slug || 'dukanak'}-orders.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const filteredOrders = useMemo(() => {
    if (range === 'all') return orders
    const now = new Date()
    const start = new Date()
    if (range === 'today') {
      start.setHours(0, 0, 0, 0)
    } else if (range === '7d') {
      start.setDate(now.getDate() - 6)
      start.setHours(0, 0, 0, 0)
    } else {
      start.setDate(now.getDate() - 29)
      start.setHours(0, 0, 0, 0)
    }
    return orders.filter((o) => new Date(o.created_at) >= start)
  }, [orders, range])

  const isRtl = i18n.language !== 'en'

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto">
        <p className="text-sm opacity-60">{t('loading')}...</p>
      </div>
    )
  }

  const deliveredTotal = filteredOrders
    .filter((o) => o.status === 'delivered')
    .reduce((sum, o) => sum + Number(o.total), 0)

  const pendingTotal = filteredOrders
    .filter((o) => o.status === 'confirmed')
    .reduce((sum, o) => sum + Number(o.total), 0)

  const newCount = filteredOrders.filter((o) => o.status === 'new').length
  const cancelledCount = filteredOrders.filter((o) => o.status === 'cancelled').length
  const cancelledRate = filteredOrders.length
    ? Math.round((cancelledCount / filteredOrders.length) * 100)
    : 0
  const avgOrder = filteredOrders.length
    ? Math.round(filteredOrders.reduce((s, o) => s + Number(o.total), 0) / filteredOrders.length)
    : 0

  const statusCounts = {
    new: filteredOrders.filter((o) => o.status === 'new').length,
    confirmed: filteredOrders.filter((o) => o.status === 'confirmed').length,
    delivered: filteredOrders.filter((o) => o.status === 'delivered').length,
    cancelled: filteredOrders.filter((o) => o.status === 'cancelled').length
  }

  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const key = localDateKey(d)
    const total = filteredOrders
      .filter((o) => localDateKey(new Date(o.created_at)) === key)
      .reduce((sum, o) => sum + Number(o.total), 0)
    return { key, label: t(DAY_KEYS[d.getDay()]), total }
  })
  const maxDay = Math.max(...last7Days.map((d) => d.total), 1)

  const productSales: Record<string, number> = {}
  const filteredIds = new Set(filteredOrders.map((o) => o.id))
  Object.entries(itemsByOrder).forEach(([orderId, items]) => {
    if (!filteredIds.has(orderId)) return
    items.forEach((it) => {
      productSales[it.product_name_snapshot] =
        (productSales[it.product_name_snapshot] || 0) + it.quantity
    })
  })
  const topProducts = Object.entries(productSales)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
  const maxProductSales = Math.max(...topProducts.map(([, qty]) => qty), 1)

  const statusColors: Record<string, string> = {
    new: 'bg-lime-soft',
    confirmed: 'bg-slate-mid/60',
    delivered: 'bg-lime-soft',
    cancelled: 'bg-red-400'
  }

  const statusLabels: Record<string, string> = {
    new: t('status_new'),
    confirmed: t('status_confirmed'),
    delivered: t('status_delivered'),
    cancelled: t('status_cancelled')
  }

  const tile = 'bg-white dark:bg-ink-dark rounded-2xl border border-slate-mid/15 shadow-sm p-4'

  const planNames: Record<string, string> = {
    free: t('plan_free'),
    pro: t('plan_pro'),
    business: t('plan_business')
  }

  const rangeButtons: { key: RangeKey; label: string }[] = [
    { key: 'today', label: t('filter_today') },
    { key: '7d', label: t('filter_7_days') },
    { key: '30d', label: t('filter_30_days') },
    { key: 'all', label: t('filter_all') }
  ]

  return (
    <div className="max-w-5xl mx-auto" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-2xl font-bold">{t('dashboard')}</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={exportCsv}
            className="text-xs px-3 py-1 rounded-full bg-slate-mid text-lime-pale font-bold"
          >
            Export CSV
          </button>
          <Link
            to="/app/upgrade"
            className="text-xs px-3 py-1 rounded-full bg-lime-soft text-ink-dark font-bold"
          >
            {planNames[effectivePlan()] || 'Free'}
          </Link>
        </div>
      </div>

      <div className="flex gap-2 mb-4 flex-wrap">
        {rangeButtons.map((b) => (
          <button
            key={b.key}
            onClick={() => setRange(b.key)}
            className={`text-xs px-3 py-1 rounded-full border ${
              range === b.key
                ? 'bg-lime-soft text-ink-dark font-bold border-lime-soft'
                : 'border-slate-mid/20'
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm">{error}</div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
        <div className={tile}>
          <p className="text-xs opacity-60">{t('revenue')}</p>
          <p className="text-2xl font-bold mt-1">{deliveredTotal}</p>
          <p className="text-xs opacity-60">{t('afn')}</p>
        </div>
        <div className={tile}>
          <p className="text-xs opacity-60">{t('pending_value')}</p>
          <p className="text-2xl font-bold mt-1">{pendingTotal}</p>
          <p className="text-xs opacity-60">{t('afn')}</p>
        </div>
        <div className={tile}>
          <p className="text-xs opacity-60">{t('orders')}</p>
          <p className="text-2xl font-bold mt-1">{filteredOrders.length}</p>
        </div>
        <div className={tile}>
          <p className="text-xs opacity-60">{t('new_orders')}</p>
          <p className="text-2xl font-bold mt-1">{newCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
        <div className={tile}>
          <p className="text-xs opacity-60">{t('avg_order_value')}</p>
          <p className="text-2xl font-bold mt-1">{avgOrder}</p>
          <p className="text-xs opacity-60">{t('afn')}</p>
        </div>
        <div className={tile}>
          <p className="text-xs opacity-60">{t('cancelled_rate')}</p>
          <p className="text-2xl font-bold mt-1">{cancelledRate}%</p>
        </div>
        <div className={tile}>
          <p className="text-xs opacity-60">{t('products')}</p>
          <p className="text-2xl font-bold mt-1">{productCount}</p>
        </div>
        <div className={tile}>
          <p className="text-xs opacity-60">{t('low_stock')}</p>
          <p className="text-2xl font-bold mt-1">{lowStock.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
        <div className={`${tile} md:col-span-2`}>
          <p className="text-sm font-bold mb-3">{t('sales_last_7_days')}</p>
          <div className="flex items-end justify-between h-36 gap-2">
            {last7Days.map((d) => (
              <div key={d.key} className="flex flex-col items-center flex-1 h-full justify-end">
                <div
                  className="w-full bg-lime-soft rounded-t-lg transition-all"
                  style={{ height: `${Math.max((d.total / maxDay) * 100, 3)}%` }}
                  title={`${d.total} ${t('afn')}`}
                />
                <span className="text-[10px] opacity-60 mt-1.5">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={tile}>
          <p className="text-sm font-bold mb-3">{t('order_status')}</p>
          <div className="flex flex-col gap-2.5">
            {Object.entries(statusCounts).map(([status, count]) => (
              <div key={status} className="flex items-center gap-2">
                <span className="text-xs w-20 opacity-80">{statusLabels[status]}</span>
                <div className="flex-1 bg-slate-mid/10 rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${statusColors[status]}`}
                    style={{ width: `${filteredOrders.length ? (count / filteredOrders.length) * 100 : 0}%` }}
                  />
                </div>
                <span className="text-xs w-5 text-end font-medium">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
        <div className={tile}>
          <p className="text-sm font-bold mb-3">{t('top_products')}</p>
          {topProducts.length === 0 ? (
            <p className="text-xs opacity-60">{t('no_products_yet')}</p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {topProducts.map(([name, qty]) => (
                <div key={name} className="flex items-center gap-2">
                  <span className="text-xs w-24 truncate">{name}</span>
                  <div className="flex-1 bg-slate-mid/10 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-lime-soft"
                      style={{ width: `${(qty / maxProductSales) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs w-5 text-end font-medium">{qty}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={tile}>
          <p className="text-sm font-bold mb-3">{t('low_stock')}</p>
          {lowStock.length === 0 ? (
            <p className="text-xs opacity-60">{t('no_low_stock')}</p>
          ) : (
            <div className="flex flex-col gap-1.5">
              {lowStock.map((p) => (
                <div key={p.id} className="flex justify-between text-xs">
                  <span className="truncate">{p.name}</span>
                  <span className="text-red-500 font-bold">{p.stock_quantity}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className={tile}>
        <p className="text-sm font-bold mb-3">{t('orders')}</p>

        {orders.length === 0 ? (
          <p className="text-sm opacity-60 text-center py-4">{t('no_products_yet')}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {orders.map((o) => (
              <div
                key={o.id}
                className="border border-slate-mid/15 rounded-xl p-3 flex flex-col gap-2"
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <p className="font-bold">{o.buyer_name}</p>
                    <p className="text-xs opacity-60">{o.buyer_phone}</p>
                  </div>
                  <select
                    value={o.status}
                    onChange={(e) => updateStatus(o.id, e.target.value)}
                    className="text-xs border border-slate-mid/20 rounded-lg px-2 py-1 bg-white dark:bg-slate-mid"
                  >
                    <option value="new">{t('status_new')}</option>
                    <option value="confirmed">{t('status_confirmed')}</option>
                    <option value="delivered">{t('status_delivered')}</option>
                    <option value="cancelled">{t('status_cancelled')}</option>
                  </select>
                </div>

                <p className="text-xs">{o.city}, {o.address}</p>
                {o.notes && <p className="text-xs opacity-70">{t('notes')}: {o.notes}</p>}
                <p className="text-xs opacity-70">
                  {t('payment')}: {o.payment_method === 'cash' ? t('cash_on_delivery') : t('wallet_transfer')}
                </p>

                <div className="border-t border-slate-mid/10 pt-2">
                  {(itemsByOrder[o.id] || []).map((it) => (
                    <p key={it.id} className="text-xs">
                      {it.product_name_snapshot} x{it.quantity} = {it.price_snapshot * it.quantity} {t('afn')}
                    </p>
                  ))}
                </div>

                <div className="flex items-center justify-between mt-1">
                  <Link
                    to={`/app/orders/${o.id}`}
                    className="text-xs text-lime-soft font-bold"
                  >
                    View
                  </Link>
                  <p className="font-bold text-sm">{o.total} {t('afn')}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}