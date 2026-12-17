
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
}

export default function Checkout() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()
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
    const load = async () => {
      const { data } = await supabase
        .from('shops')
        .select('*')
        .eq('slug', slug)
        .maybeSingle()
      if (data) setShop(data)
    }
    load()
  }, [slug])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!shop) return
    if (items.length === 0) {
      setError('Your cart is empty')
      return
    }
    setSaving(true)
    setError('')

    const payloadItems = items.map((i) => ({
      product_id: i.productId,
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

    const lines = items.map(
      (i) => `${i.name} x${i.quantity} = ${i.price * i.quantity} AFN`
    )
    const message = [
      `Order ${String(orderId).slice(0, 8)}`,
      `Shop: ${shop.shop_name_local || shop.shop_name}`,
      `Name: ${buyerName}`,
      `Phone: ${buyerPhone}`,
      `City: ${city}`,
      `Address: ${address}`,
      notes ? `Notes: ${notes}` : '',
      `Payment: ${paymentMethod === 'cash' ? 'Cash on delivery' : 'Wallet transfer'}`,
      '',
      'Items:',
      ...lines,
      '',
      `Total: ${totalPrice()} AFN`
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

  return (
    <div className="min-h-screen bg-lime-pale dark:bg-slate-mid">
      <div className="max-w-md mx-auto p-4">
        <Link to={`/shop/${slug}/cart`} className="text-sm text-lime-soft font-bold">
          {t('back')}
        </Link>

        <h1 className="text-xl font-bold my-4">Checkout</h1>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Name" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} required />
          <Input label="Phone" type="tel" value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} required />
          <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} required />
          <Input label="Address" value={address} onChange={(e) => setAddress(e.target.value)} required />
          <Input label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Payment</label>
            <div className="flex items-center gap-2">
              <input
                type="radio"
                id="cash"
                name="payment"
                checked={paymentMethod === 'cash'}
                onChange={() => setPaymentMethod('cash')}
              />
              <label htmlFor="cash" className="text-sm">Cash on delivery</label>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="radio"
                id="wallet"
                name="payment"
                checked={paymentMethod === 'wallet'}
                onChange={() => setPaymentMethod('wallet')}
              />
              <label htmlFor="wallet" className="text-sm">
                Wallet transfer to: {shop.wallet_number || 'not set'}
              </label>
            </div>
          </div>

          <div className="flex justify-between items-center border-t pt-3">
            <p className="font-bold">Total</p>
            <p className="font-bold">{totalPrice()} AFN</p>
          </div>

          <Button type="submit" disabled={saving}>
            {saving ? 'Placing order...' : 'Place Order'}
          </Button>
        </form>
      </div>
    </div>
  )
}