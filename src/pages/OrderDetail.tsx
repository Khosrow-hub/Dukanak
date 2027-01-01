import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'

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
  variant_name_snapshot: string | null
  price_snapshot: number
  quantity: number
}

interface Shop {
  shop_name: string
  shop_name_local: string
  city: string
  whatsapp_number: string
  wallet_number: string | null
}

const ALL_STATUSES = ['new', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']

export default function OrderDetail() {
  const { id } = useParams()
  const { t, i18n } = useTranslation()
  const [order, setOrder] = useState<Order | null>(null)
  const [items, setItems] = useState<OrderItem[]>([])
  const [shop, setShop] = useState<Shop | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [showInvoice, setShowInvoice] = useState(false)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError('')

      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .select('*')
        .eq('id', id)
        .maybeSingle()

      if (orderError) {
        setError(orderError.message)
        setLoading(false)
        return
      }
      if (!orderData) {
        setError('Order not found')
        setLoading(false)
        return
      }

      setOrder(orderData)

      const { data: itemData, error: itemError } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', orderData.id)

      if (itemError) {
        setError(itemError.message)
      } else {
        setItems(itemData || [])
      }

      const { data: shopData } = await supabase
        .from('shops')
        .select('shop_name, shop_name_local, city, whatsapp_number, wallet_number')
        .eq('id', orderData.shop_id)
        .maybeSingle()
      if (shopData) setShop(shopData)

      setLoading(false)
    }

    load()
  }, [id])

  const updateStatus = async (status: string) => {
    if (!order) return

    if (status === 'cancelled') {
      const { error: rpcError } = await supabase.rpc('cancel_order', { p_order_id: order.id })
      if (rpcError) {
        setError(rpcError.message)
        return
      }
      setOrder({ ...order, status })
      return
    }

    const { error: updateError } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', order.id)
    if (updateError) {
      setError(updateError.message)
    } else {
      setOrder({ ...order, status })
    }
  }

  const handleCopyPhone = async () => {
    if (!order) return
    try {
      await navigator.clipboard.writeText(order.buyer_phone)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('Could not copy')
    }
  }

  const handlePrint = () => {
    setShowInvoice(true)
    setTimeout(() => {
      window.print()
    }, 100)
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
      <div className="max-w-3xl mx-auto">
        <p className="text-sm opacity-60">{t('loading')}...</p>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="max-w-3xl mx-auto" dir={isRtl ? 'rtl' : 'ltr'}>
        <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm">{error || 'Order not found'}</div>
        <Link to="/app/dashboard" className="text-sm text-lime-soft font-bold">
          {t('back')}
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between mb-4 no-print">
        <Link to="/app/dashboard" className="text-sm text-lime-soft font-bold">
          {t('back')}
        </Link>
        <p className="text-xs opacity-60">
          {t('order_number')}: {order.id.slice(0, 8)}
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm no-print">{error}</div>
      )}

      <div className="no-print flex flex-col gap-3">
        <div className={tile}>
          <div className="flex justify-between items-start gap-3 mb-3">
            <div>
              <p className="text-lg font-bold">{order.buyer_name}</p>
              <p className="text-sm opacity-70">{order.buyer_phone}</p>
            </div>
            <select
              value={order.status}
              onChange={(e) => updateStatus(e.target.value)}
              className="text-xs border border-slate-mid/20 rounded-lg px-2 py-1 bg-white dark:bg-slate-mid"
            >
              {ALL_STATUSES.map((s) => (
                <option key={s} value={s}>{statusLabels[s]}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleCopyPhone}
              className="text-xs bg-slate-mid/10 rounded-lg px-3 py-1.5"
            >
              {copied ? t('copied') : t('copy_phone')}
            </button>
            <button
              onClick={handlePrint}
              className="text-xs bg-lime-soft text-ink-dark rounded-lg px-3 py-1.5 font-bold"
            >
              Print invoice
            </button>
          </div>
        </div>

        <div className={`${tile} mb-3`}>
          <p className="text-xs opacity-60 mb-1">{t('address')}</p>
          <p className="text-sm">{order.city}, {order.address}</p>
          {order.notes && (
            <>
              <p className="text-xs opacity-60 mt-3 mb-1">{t('notes')}</p>
              <p className="text-sm">{order.notes}</p>
            </>
          )}
          <p className="text-xs opacity-60 mt-3 mb-1">{t('payment')}</p>
          <p className="text-sm">
            {order.payment_method === 'cash' ? t('cash_on_delivery') : t('wallet_transfer')}
            {order.payment_method === 'wallet' && shop?.wallet_number ? ` (${shop.wallet_number})` : ''}
          </p>
        </div>

        <div className={tile}>
          <p className="text-sm font-bold mb-3">{t('orders')}</p>
          <div className="flex flex-col gap-2">
            {items.map((it) => (
              <div key={it.id} className="flex justify-between text-sm">
                <span>
                  {it.product_name_snapshot}
                  {it.variant_name_snapshot ? ` (${it.variant_name_snapshot})` : ''}
                  {' '}x{it.quantity}
                </span>
                <span>{it.price_snapshot * it.quantity} {t('afn')}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-mid/10 mt-3 pt-3 flex justify-between font-bold">
            <span>{t('total')}</span>
            <span>{order.total} {t('afn')}</span>
          </div>
        </div>
      </div>

      {showInvoice && (
        <div className="print-only hidden bg-white text-black p-6 rounded-xl border border-slate-mid/20" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-xl font-bold">{shop?.shop_name_local || shop?.shop_name || 'Dukanak'}</p>
              <p className="text-sm">{shop?.city}</p>
              <p className="text-sm">WhatsApp: {shop?.whatsapp_number}</p>
            </div>
            <div className="text-sm text-right">
              <p className="font-bold">Invoice</p>
              <p>Order: {order.id.slice(0, 8)}</p>
              <p>{new Date(order.created_at).toLocaleString()}</p>
            </div>
          </div>

          <div className="mb-4 text-sm">
            <p><strong>Buyer:</strong> {order.buyer_name}</p>
            <p><strong>Phone:</strong> {order.buyer_phone}</p>
            <p><strong>Address:</strong> {order.city}, {order.address}</p>
            {order.notes && <p><strong>Notes:</strong> {order.notes}</p>}
          </div>

          <table className="w-full text-sm border-collapse mb-4">
            <thead>
              <tr className="border-b border-black text-left">
                <th className="py-1">Item</th>
                <th className="py-1 text-center">Qty</th>
                <th className="py-1 text-right">Price</th>
                <th className="py-1 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id} className="border-b border-gray-300">
                  <td className="py-1">
                    {it.product_name_snapshot}
                    {it.variant_name_snapshot ? ` (${it.variant_name_snapshot})` : ''}
                  </td>
                  <td className="py-1 text-center">{it.quantity}</td>
                  <td className="py-1 text-right">{it.price_snapshot} AFN</td>
                  <td className="py-1 text-right">{it.price_snapshot * it.quantity} AFN</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end text-base font-bold mb-4">
            <span className="mr-3">Total:</span>
            <span>{order.total} AFN</span>
          </div>

          <div className="text-sm">
            <p><strong>Payment:</strong> {order.payment_method === 'cash' ? 'Cash on delivery' : 'Wallet transfer'}</p>
            <p><strong>Status:</strong> {statusLabels[order.status] || order.status}</p>
          </div>

          <p className="text-xs text-center mt-6">Thank you for your order.</p>
        </div>
      )}
    </div>
  )
}