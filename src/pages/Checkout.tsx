import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import { useCartStore } from '../store/useCartStore'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

interface Shop {
  id: string
  slug: string
  shop_name: string
  shop_name_local: string
  whatsapp_number: string
  wallet_number: string | null
  delivery_fee: number
  minimum_order: number
}

export default function Checkout() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()
  const { items, totalPrice, clearCart } = useCartStore()

  const [shop, setShop] = useState<Shop | null>(null)
  const [buyerName, setBuyerName] = useState('')
  const [buyerPhone, setBuyerPhone] = useState('')
  const [city, setCity] = useState('')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'wallet'>('cash')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem('dukanak_buyer')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.name) setBuyerName(parsed.name)
        if (parsed.phone) setBuyerPhone(parsed.phone)
        if (parsed.city) setCity(parsed.city)
        if (parsed.address) setAddress(parsed.address)
      }
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from('public_shops')
        .select('*')
        .eq('slug', slug)
        .maybeSingle()
      if (data) setShop(data)
    }
    load()
  }, [slug])

  const revalidateCart = async (): Promise<boolean> => {
    const productIds = items.filter((i) => !i.variantId).map((i) => i.productId)
    const variantIds = items.filter((i) => i.variantId).map((i) => i.variantId as string)

    if (productIds.length > 0) {
      const { data: products } = await supabase
        .from('products')
        .select('id, price_afn, stock_quantity, name')
        .in('id', productIds)

      for (const item of items.filter((i) => !i.variantId)) {
        const db = (products || []).find((p) => p.id === item.productId)
        if (!db) {
          setError(`Product no longer available: ${item.name}`)
          return false
        }
        if (db.stock_quantity < item.quantity) {
          setError(`Not enough stock for ${db.name}. Only ${db.stock_quantity} left.`)
          return false
        }
        if (Number(db.price_afn) !== item.price) {
          setError(`Price changed for ${item.name}. Please refresh the cart.`)
          return false
        }
      }
    }

    if (variantIds.length > 0) {
      const { data: variants } = await supabase
        .from('product_variants')
        .select('id, price_afn, stock_quantity, name, product_id')
        .in('id', variantIds)

      for (const item of items.filter((i) => i.variantId)) {
        const db = (variants || []).find((v) => v.id === item.variantId)
        if (!db) {
          setError(`Variant no longer available: ${item.variantName}`)
          return false
        }
        if (db.stock_quantity < item.quantity) {
          setError(`Not enough stock for ${db.name}. Only ${db.stock_quantity} left.`)
          return false
        }
        if (Number(db.price_afn) !== item.price) {
          setError(`Price changed for ${item.variantName || item.name}. Please refresh the cart.`)
          return false
        }
      }
    }

    return true
  }

  const subtotal = totalPrice()
  const deliveryFee = shop?.delivery_fee || 0
  const grandTotal = subtotal + deliveryFee
  const belowMinimum = !!shop && shop.minimum_order > 0 && subtotal < shop.minimum_order

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!shop) return
    if (items.length === 0) {
      setError(t('empty_cart'))
      return
    }
    if (belowMinimum) {
      setError(`Minimum order is ${shop.minimum_order} ${t('afn')}`)
      return
    }
    setSaving(true)
    setError('')

    const ok = await revalidateCart()
    if (!ok) {
      setSaving(false)
      return
    }

    const payloadItems = items.map((i) => ({
      product_id: i.productId,
      variant_id: i.variantId || null,
      name: i.name,
      price: i.price,
      quantity: i.quantity
    }))

    const { data: orderId, error: fnError } = await supabase.rpc('create_order', {
      p_shop_id: shop.id,
      p_buyer_name: buyerName.trim(),
      p_buyer_phone: buyerPhone.trim(),
      p_city: city.trim(),
      p_address: address.trim(),
      p_notes: notes.trim() || null,
      p_payment_method: paymentMethod,
      p_items: payloadItems
    })

    if (fnError) {
      setError(fnError.message)
      setSaving(false)
      return
    }

    try {
      localStorage.setItem(
        'dukanak_buyer',
        JSON.stringify({
          name: buyerName.trim(),
          phone: buyerPhone.trim(),
          city: city.trim(),
          address: address.trim()
        })
      )
    } catch {
      // ignore
    }

    const lines = items.map(
      (i) =>
        `${i.name}${i.variantName ? ` (${i.variantName})` : ''} x${i.quantity} = ${i.price * i.quantity} AFN`
    )
    const message = [
      `${t('order_number')} ${String(orderId).slice(0, 8)}`,
      `${t('shop')}: ${shop.shop_name_local || shop.shop_name}`,
      `${t('name')}: ${buyerName}`,
      `${t('phone')}: ${buyerPhone}`,
      `${t('city')}: ${city}`,
      `${t('address')}: ${address}`,
      notes ? `${t('notes')}: ${notes}` : '',
      `${t('payment')}: ${paymentMethod === 'cash' ? t('cash_on_delivery') : t('wallet_transfer')}`,
      '',
      `${t('products')}:`,
      ...lines,
      '',
      `${t('subtotal')}: ${subtotal} AFN`,
      deliveryFee > 0 ? `${t('delivery_fee')}: ${deliveryFee} AFN` : '',
      `${t('total')}: ${grandTotal} AFN`
    ]
      .filter(Boolean)
      .join('\n')

    const waNumber = shop.whatsapp_number.replace(/[^0-9]/g, '')
    const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`

    clearCart()
    navigate(`/shop/${slug}/order/${orderId}`)
    window.open(waLink, '_blank')
    setSaving(false)
  }

  if (!shop) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  const isRtl = i18n.language !== 'en'
  const card = 'bg-white dark:bg-ink-dark rounded-2xl border border-slate-mid/15 shadow-sm p-4'

  return (
    <div className="min-h-screen bg-lime-pale dark:bg-slate-mid" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="max-w-md mx-auto p-4">
        <Link to={`/shop/${slug}/cart`} className="text-sm text-lime-soft font-bold">
          {t('back')}
        </Link>

        <h1 className="text-xl font-bold my-4">{t('checkout')}</h1>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>
        )}

        {belowMinimum && (
          <div className="bg-slate-mid/20 text-slate-mid dark:text-lime-pale p-3 rounded-lg mb-4 text-sm">
            {t('minimum_order')}: {shop.minimum_order} {t('afn')}
          </div>
        )}

        <div className={card}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input label={t('name')} value={buyerName} onChange={(e) => setBuyerName(e.target.value)} required />
            <Input label={t('phone')} type="tel" value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} required />
            <Input label={t('city')} value={city} onChange={(e) => setCity(e.target.value)} required />
            <Input label={t('address')} value={address} onChange={(e) => setAddress(e.target.value)} required />
            <Input label={t('notes')} value={notes} onChange={(e) => setNotes(e.target.value)} />

            <div className="flex flex-col gap-2 border-t border-slate-mid/10 pt-3">
              <label className="text-sm font-bold">{t('payment')}</label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'cash'}
                  onChange={() => setPaymentMethod('cash')}
                />
                {t('cash_on_delivery')}
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'wallet'}
                  onChange={() => setPaymentMethod('wallet')}
                />
                {t('wallet_transfer')}: {shop.wallet_number || '-'}
              </label>
            </div>

            <div className="border-t border-slate-mid/10 pt-3 flex flex-col gap-1 text-sm">
              <div className="flex justify-between">
                <span className="opacity-70">{t('subtotal')}</span>
                <span>{subtotal} {t('afn')}</span>
              </div>
              {deliveryFee > 0 && (
                <div className="flex justify-between">
                  <span className="opacity-70">{t('delivery_fee')}</span>
                  <span>{deliveryFee} {t('afn')}</span>
                </div>
              )}
              <div className="flex justify-between font-bold">
                <span>{t('total')}</span>
                <span>{grandTotal} {t('afn')}</span>
              </div>
            </div>

            <Button type="submit" disabled={saving || belowMinimum}>
              {saving ? t('placing_order') : t('place_order')}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}