import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import imageCompression from 'browser-image-compression'
import { supabase } from '../lib/supabase'
import { useShopStore } from '../store/useShopStore'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

function makeSlug(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function randomSlug(name: string) {
  const base = makeSlug(name) || 'shop'
  const suffix = Math.floor(1000 + Math.random() * 9000)
  return `${base}-${suffix}`
}

const BRAND_COLORS = ['#B7D894', '#E0F8C7', '#F2C94C', '#F2994A', '#EB5757', '#2D9CDB', '#9B51E0', '#36415A']

export default function ShopSettings() {
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()
  const { shop, fetchShop } = useShopStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [checking, setChecking] = useState(true)

  const [shopName, setShopName] = useState('')
  const [shopNameLocal, setShopNameLocal] = useState('')
  const [city, setCity] = useState('')
  const [description, setDescription] = useState('')
  const [whatsappNumber, setWhatsappNumber] = useState('')
  const [walletNumber, setWalletNumber] = useState('')
  const [deliveryFee, setDeliveryFee] = useState('0')
  const [minimumOrder, setMinimumOrder] = useState('0')
  const [slug, setSlug] = useState('')
  const [logoUrl, setLogoUrl] = useState('')
  const [brandColor, setBrandColor] = useState('#B7D894')
  const [logoFile, setLogoFile] = useState<File | null>(null)

  useEffect(() => {
    const checkAuth = async () => {
      const { data } = await supabase.auth.getUser()
      if (!data.user) {
        navigate('/app/login')
        return
      }
      setChecking(false)
    }
    checkAuth()
  }, [navigate])

  useEffect(() => {
    if (shop) {
      const s = shop as unknown as Record<string, unknown>
      setShopName(shop.shop_name || '')
      setShopNameLocal(shop.shop_name_local || '')
      setCity(shop.city || '')
      setDescription(shop.description || '')
      setWhatsappNumber(shop.whatsapp_number || '')
      setWalletNumber(shop.wallet_number || '')
      setDeliveryFee(String(s.delivery_fee ?? 0))
      setMinimumOrder(String(s.minimum_order ?? 0))
      setSlug(shop.slug || '')
      setLogoUrl(String(s.logo_url ?? ''))
      setBrandColor(String(s.brand_color ?? '#B7D894'))
    }
  }, [shop])

  const handleNameBlur = () => {
    if (!slug && shopName) {
      const base = makeSlug(shopName)
      if (base) setSlug(base)
    }
  }

  const handleGenerate = () => {
    if (shopName.trim()) {
      setSlug(randomSlug(shopName))
    }
  }

  const shopUrl = `${window.location.origin}/shop/${slug}`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shopUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('Could not copy the link')
    }
  }

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(`${shopNameLocal || shopName}\n${shopUrl}`)
    window.open(`https://wa.me/?text=${text}`, '_blank')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    let cleanSlug = slug.trim().toLowerCase()
    if (!cleanSlug) {
      cleanSlug = randomSlug(shopName)
    }

    if (!/^[a-z0-9-]+$/.test(cleanSlug)) {
      setError('Link name is not valid')
      setLoading(false)
      return
    }

    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user) {
      navigate('/app/login')
      return
    }

    let newLogoUrl = logoUrl

    if (logoFile && shop) {
      const compressed = await imageCompression(logoFile, {
        maxSizeMB: 0.1,
        maxWidthOrHeight: 300,
        useWebWorker: true
      })
      const filePath = `${shop.id}/logo-${Date.now()}.jpg`
      const { error: uploadError } = await supabase.storage
        .from('shop_logos')
        .upload(filePath, compressed)

      if (uploadError) {
        setError(uploadError.message)
        setLoading(false)
        return
      }
      const { data: urlData } = supabase.storage
        .from('shop_logos')
        .getPublicUrl(filePath)
      newLogoUrl = urlData.publicUrl
      setLogoUrl(newLogoUrl)
      setLogoFile(null)
    }

    const basePayload = {
      slug: cleanSlug,
      shop_name: shopName.trim(),
      shop_name_local: shopNameLocal.trim(),
      description: description.trim() || null,
      city: city.trim(),
      whatsapp_number: whatsappNumber.trim(),
      wallet_number: walletNumber.trim() || null,
      delivery_fee: Number(deliveryFee) || 0,
      minimum_order: Number(minimumOrder) || 0,
      logo_url: newLogoUrl || null,
      brand_color: brandColor
    }

    if (shop) {
      const { error: updateError } = await supabase
        .from('shops')
        .update(basePayload)
        .eq('id', shop.id)

      if (updateError) {
        if (updateError.message.toLowerCase().includes('duplicate') || updateError.message.toLowerCase().includes('unique')) {
          setError('This link name is already taken. Click Generate for a new one.')
        } else {
          setError(updateError.message)
        }
        setLoading(false)
        return
      }
    } else {
      const { error: insertError } = await supabase
        .from('shops')
        .insert({ ...basePayload, owner_id: userData.user.id })

      if (insertError) {
        if (insertError.message.toLowerCase().includes('duplicate') || insertError.message.toLowerCase().includes('unique')) {
          setError('This link name is already taken. Click Generate for a new one.')
        } else {
          setError(insertError.message)
        }
        setLoading(false)
        return
      }
    }

    await fetchShop(userData.user.id)
    navigate('/app/dashboard')
    setLoading(false)
  }

  const isRtl = i18n.language !== 'en'

  if (checking) {
    return (
      <div className="max-w-3xl mx-auto">
        <p className="text-sm opacity-60">{t('loading')}...</p>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto" dir={isRtl ? 'rtl' : 'ltr'}>
      <h2 className="text-2xl font-bold mb-4">{t('shop_settings')}</h2>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm">{error}</div>
      )}

      <div className="bg-white dark:bg-ink-dark rounded-2xl border border-slate-mid/15 shadow-sm p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label={t('shop_name')}
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              onBlur={handleNameBlur}
              required
            />
            <Input
              label={t('local_name')}
              value={shopNameLocal}
              onChange={(e) => setShopNameLocal(e.target.value)}
              required
            />
            <Input
              label={t('city')}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
            />
            <Input
              label={t('whatsapp_number')}
              type="tel"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              required
            />
            <Input
              label={t('wallet_number')}
              value={walletNumber}
              onChange={(e) => setWalletNumber(e.target.value)}
            />
            <Input
              label={t('delivery_fee')}
              type="number"
              min="0"
              value={deliveryFee}
              onChange={(e) => setDeliveryFee(e.target.value)}
            />
            <Input
              label={t('minimum_order')}
              type="number"
              min="0"
              value={minimumOrder}
              onChange={(e) => setMinimumOrder(e.target.value)}
            />
          </div>

          <Input
            label={t('description')}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="border border-slate-mid/15 rounded-xl p-3 flex flex-col gap-3">
            <p className="text-sm font-bold">Branding</p>

            <div className="flex items-center gap-3">
              {logoUrl && (
                <img src={logoUrl} alt="Logo" className="w-14 h-14 rounded-xl object-cover border border-slate-mid/15" />
              )}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium opacity-70">Logo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium opacity-70">Brand color</label>
              <div className="flex flex-wrap gap-2">
                {BRAND_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setBrandColor(c)}
                    className={`w-8 h-8 rounded-full border-2 ${
                      brandColor === c ? 'border-slate-mid dark:border-lime-pale' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="border border-slate-mid/15 rounded-xl p-3 flex flex-col gap-2">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="text-xs font-medium opacity-70">{t('shop_link_slug')}</label>
                <input
                  value={slug}
                  readOnly
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-mid/20 bg-white dark:bg-slate-mid text-slate-mid dark:text-lime-pale text-sm"
                />
              </div>
              <button
                type="button"
                onClick={handleGenerate}
                className="px-3 py-2 rounded-xl bg-slate-mid text-lime-pale text-xs font-bold hover:opacity-90"
              >
                Generate
              </button>
            </div>
            <p className="text-[11px] opacity-50">{t('shop_link_hint')}</p>

            {slug && (
              <>
                <p className="text-xs opacity-60 mt-1">{t('your_shop_link')}:</p>
                <p className="text-sm break-all font-medium">{shopUrl}</p>
                <div className="flex gap-2">
                  <Button type="button" variant="secondary" onClick={handleCopy}>
                    {copied ? t('copied') : t('copy_link')}
                  </Button>
                  <Button type="button" onClick={handleWhatsAppShare}>
                    {t('share_on_whatsapp')}
                  </Button>
                </div>
              </>
            )}
          </div>

          <Button type="submit" disabled={loading}>
            {loading ? t('saving') : shop ? t('update_shop') : t('create_shop')}
          </Button>
        </form>
      </div>
    </div>
  )
}