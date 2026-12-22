import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { QRCodeSVG } from 'qrcode.react'
import { supabase } from '../lib/supabase'
import { useShopStore } from '../store/useShopStore'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

const PLATFORM_WALLET = '1307100'
const PLATFORM_QR = '1307100'

const PLANS = [
  { code: 'free', price: 0, limit: '20' },
  { code: 'pro', price: 399, limit: '200' },
  { code: 'business', price: 899, limit: 'unlimited' }
]

interface PaymentRow {
  id: string
  plan: string
  amount: number
  reference: string
  status: string
  created_at: string
}

export default function Upgrade() {
  const { t, i18n } = useTranslation()
  const { shop, effectivePlan } = useShopStore()
  const [selectedPlan, setSelectedPlan] = useState<'pro' | 'business'>('pro')
  const [reference, setReference] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [payments, setPayments] = useState<PaymentRow[]>([])
  const [copied, setCopied] = useState(false)

  const loadPayments = async () => {
    if (!shop) return
    const { data } = await supabase
      .from('subscription_payments')
      .select('*')
      .eq('shop_id', shop.id)
      .order('created_at', { ascending: false })
    setPayments(data || [])
  }

  useEffect(() => {
    loadPayments()
  }, [shop])

  const selected = PLANS.find((p) => p.code === selectedPlan) || PLANS[1]

  const handleCopyWallet = async () => {
    try {
      await navigator.clipboard.writeText(PLATFORM_WALLET)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('Could not copy')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!shop) return
    setSaving(true)
    setError('')
    setMessage('')

    const { error: insertError } = await supabase
      .from('subscription_payments')
      .insert({
        shop_id: shop.id,
        plan: selectedPlan,
        amount: selected.price,
        reference: reference.trim()
      })

    if (insertError) {
      setError(insertError.message)
      setSaving(false)
      return
    }

    setReference('')
    setMessage(t('payment_submitted'))
    await loadPayments()
    setSaving(false)
  }

  const isRtl = i18n.language !== 'en'
  const tile = 'bg-white dark:bg-ink-dark rounded-2xl border border-slate-mid/15 shadow-sm p-4'

  const planLabel = (code: string) => {
    if (code === 'free') return t('plan_free')
    if (code === 'pro') return t('plan_pro')
    return t('plan_business')
  }

  const statusLabel = (status: string) => {
    if (status === 'approved') return t('status_approved')
    if (status === 'rejected') return t('status_rejected')
    return t('status_pending')
  }

  const currentPlan = effectivePlan()

  return (
    <div className="max-w-5xl mx-auto" dir={isRtl ? 'rtl' : 'ltr'}>
      <h2 className="text-2xl font-bold mb-4">{t('upgrade')}</h2>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm">{error}</div>}
      {message && <div className="bg-lime-soft text-ink-dark p-3 rounded-xl mb-4 text-sm">{message}</div>}

      <div className={`${tile} mb-4`}>
        <p className="text-xs opacity-60">{t('current_plan')}</p>
        <p className="text-lg font-bold">{planLabel(currentPlan)}</p>
        <p className="text-xs opacity-60 mt-1">
          {t('plan_expires')}: {shop?.plan_expires_at ? new Date(shop.plan_expires_at).toLocaleDateString() : t('no_expiry')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        {PLANS.map((p) => (
          <div
            key={p.code}
            className={`${tile} ${p.code === currentPlan ? 'border-lime-soft border-2' : ''}`}
          >
            <p className="font-bold">{planLabel(p.code)}</p>
            <p className="text-2xl font-bold mt-1">
              {p.price === 0 ? t('plan_free') : `${p.price} ${t('afn')}`}
            </p>
            {p.price > 0 && <p className="text-xs opacity-60">{t('per_month')}</p>}
            <p className="text-xs opacity-70 mt-2">
              {p.limit === 'unlimited' ? 'Unlimited products' : `Up to ${p.limit} products`}
            </p>
          </div>
        ))}
      </div>

      <div className={`${tile} mb-4`}>
        <p className="text-sm font-bold mb-3">{t('pay_with_wallet')}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col items-center gap-3">
            <QRCodeSVG value={PLATFORM_QR} size={160} />
            <p className="text-xs opacity-60 text-center">{t('scan_qr')}</p>
            <p className="text-sm font-medium break-all">{PLATFORM_WALLET}</p>
            <button
              type="button"
              onClick={handleCopyWallet}
              className="text-xs bg-slate-mid/10 rounded-lg px-3 py-1.5"
            >
              {copied ? t('copied') : t('copy_link')}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedPlan('pro')}
                className={`flex-1 text-xs px-3 py-2 rounded-xl border ${
                  selectedPlan === 'pro' ? 'bg-lime-soft text-ink-dark font-bold border-lime-soft' : 'border-slate-mid/20'
                }`}
              >
                {t('plan_pro')} (399 {t('afn')})
              </button>
              <button
                type="button"
                onClick={() => setSelectedPlan('business')}
                className={`flex-1 text-xs px-3 py-2 rounded-xl border ${
                  selectedPlan === 'business' ? 'bg-lime-soft text-ink-dark font-bold border-lime-soft' : 'border-slate-mid/20'
                }`}
              >
                {t('plan_business')} (899 {t('afn')})
              </button>
            </div>

            <Input
              label={t('payment_reference')}
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              required
            />

            <Button type="submit" disabled={saving}>
              {saving ? t('saving') : t('submit_payment')}
            </Button>
          </form>
        </div>
      </div>

      <div className={tile}>
        <p className="text-sm font-bold mb-3">{t('payment_history')}</p>
        {payments.length === 0 ? (
          <p className="text-xs opacity-60">No payments yet</p>
        ) : (
          <div className="flex flex-col gap-2">
            {payments.map((p) => (
              <div key={p.id} className="flex justify-between text-xs border-b border-slate-mid/10 pb-2">
                <span>{planLabel(p.plan)}</span>
                <span>{p.amount} {t('afn')}</span>
                <span className="opacity-60">{p.reference}</span>
                <span className="font-bold">{statusLabel(p.status)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}