import { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import LanguageToggle from '../components/LanguageToggle'
import { useCartStore } from '../store/useCartStore'

interface Shop {
  id: string
  slug: string
  shop_name: string
  shop_name_local: string
  description: string | null
  city: string
  whatsapp_number: string
  wallet_number: string | null
  is_suspended: boolean
  delivery_fee: number
  minimum_order: number
  logo_url: string | null
  brand_color: string
}

interface Variant {
  id: string
  product_id: string
  name: string
  price_afn: number
  stock_quantity: number
}

interface Product {
  id: string
  name: string
  description: string | null
  price_afn: number
  image_url: string | null
  category: string | null
  in_stock: boolean
  stock_quantity: number
}

export default function Storefront() {
  const { slug } = useParams()
  const { t } = useTranslation()
  const [shop, setShop] = useState<Shop | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [variantsByProduct, setVariantsByProduct] = useState<Record<string, Variant[]>>({})
  const [selectedVariant, setSelectedVariant] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { addItem, totalItems } = useCartStore()
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError('')

      const { data: shopData, error: shopError } = await supabase
        .from('public_shops')
        .select('*')
        .eq('slug', slug)
        .maybeSingle()

      if (shopError) {
        setError('Query error: ' + shopError.message)
        setLoading(false)
        return
      }

      if (!shopData) {
        setError('No shop found with slug: ' + slug)
        setLoading(false)
        return
      }

      setShop(shopData)

      if (shopData.is_suspended) {
        setLoading(false)
        return
      }

      const { data: productData, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq('shop_id', shopData.id)
        .order('created_at', { ascending: false })

      if (productError) {
        setError('Product error: ' + productError.message)
        setLoading(false)
        return
      }

      const list = productData || []
      setProducts(list)

      if (list.length > 0) {
        const ids = list.map((p) => p.id)
        const { data: variantData } = await supabase
          .from('product_variants')
          .select('*')
          .in('product_id', ids)
          .order('name')

        const grouped: Record<string, Variant[]> = {}
        for (const v of variantData || []) {
          if (!grouped[v.product_id]) grouped[v.product_id] = []
          grouped[v.product_id].push(v)
        }
        setVariantsByProduct(grouped)

        const initial: Record<string, string> = {}
        list.forEach((p) => {
          const vlist = grouped[p.id] || []
          const firstAvailable = vlist.find((v) => v.stock_quantity > 0) || vlist[0]
          if (firstAvailable) initial[p.id] = firstAvailable.id
        })
        setSelectedVariant(initial)
      }

      setLoading(false)
    }

    load()
  }, [slug])

  const categories = useMemo(() => {
    const set = new Set<string>()
    products.forEach((p) => {
      if (p.category && p.category.trim()) set.add(p.category.trim())
    })
    return Array.from(set)
  }, [products])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => {
      if (activeCategory && (p.category || '').trim() !== activeCategory) return false
      if (!q) return true
      const inName = p.name.toLowerCase().includes(q)
      const inDesc = (p.description || '').toLowerCase().includes(q)
      return inName || inDesc
    })
  }, [products, query, activeCategory])

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  if (error || !shop) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4 text-center">
        <p>{error || 'Shop not found'}</p>
        <Link to="/app/login" className="text-lime-soft font-bold">{t('back')}</Link>
      </div>
    )
  }

  if (shop.is_suspended) {
    return (
      <div className="min-h-screen bg-lime-pale dark:bg-slate-mid flex flex-col items-center justify-center gap-4 p-4 text-center">
        <p className="text-lg font-bold">This shop is temporarily unavailable</p>
      </div>
    )
  }

  const count = totalItems()
  const brand = shop.brand_color || '#B7D894'

  return (
    <div className="min-h-screen bg-lime-pale dark:bg-slate-mid">
      <div className="max-w-md mx-auto p-4">
        <div className="flex justify-between items-center mb-4 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {shop.logo_url && (
              <img src={shop.logo_url} alt="Logo" className="w-10 h-10 rounded-xl object-cover" />
            )}
            <h1 className="text-xl font-bold truncate" style={{ color: brand }}>
              {shop.shop_name_local || shop.shop_name}
            </h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle />
            <Link
              to={`/shop/${shop.slug}/cart`}
              className="text-xs bg-slate-mid text-lime-pale px-2 py-1 rounded"
            >
              {t('cart_label')} ({count})
            </Link>
          </div>
        </div>

        {shop.description && (
          <p className="text-sm opacity-80 mb-2">{shop.description}</p>
        )}
        <p className="text-sm opacity-60">{t('city')}: {shop.city}</p>
        {shop.delivery_fee > 0 && (
          <p className="text-sm opacity-60">{t('delivery_fee')}: {shop.delivery_fee} {t('afn')}</p>
        )}
        {shop.minimum_order > 0 && (
          <p className="text-sm opacity-60">{t('minimum_order')}: {shop.minimum_order} {t('afn')}</p>
        )}

        <div className="mb-4 mt-3">
          {products.length > 0 && (
            <div className="flex flex-col gap-2">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('search_products')}
                className="w-full px-3 py-2 rounded-xl border border-slate-mid/20 bg-white dark:bg-ink-dark text-sm"
              />
              {categories.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setActiveCategory(null)}
                    className="text-xs px-2.5 py-1 rounded-full border"
                    style={
                      activeCategory === null
                        ? { backgroundColor: brand, color: '#202734', borderColor: brand, fontWeight: 'bold' }
                        : { borderColor: 'rgba(54,65,90,0.3)' }
                    }
                  >
                    {t('all_categories')}
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c}
                      onClick={() => setActiveCategory(c)}
                      className="text-xs px-2.5 py-1 rounded-full border"
                      style={
                        activeCategory === c
                          ? { backgroundColor: brand, color: '#202734', borderColor: brand, fontWeight: 'bold' }
                          : { borderColor: 'rgba(54,65,90,0.3)' }
                      }
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <h2 className="text-lg font-bold mb-3">{t('products')}</h2>

        {products.length === 0 ? (
          <p className="text-sm opacity-60">{t('no_products')}</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm opacity-60">{t('no_match')}</p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((p) => {
              const variants = variantsByProduct[p.id] || []
              const chosenId = selectedVariant[p.id]
              const chosenVariant = variants.find((v) => v.id === chosenId) || null
              const price = chosenVariant ? chosenVariant.price_afn : p.price_afn
              const stock = chosenVariant ? chosenVariant.stock_quantity : p.stock_quantity
              return (
                <div
                  key={p.id}
                  className="bg-white dark:bg-ink-dark rounded-xl overflow-hidden border border-slate-mid/10 flex flex-col"
                >
                  <Link to={`/shop/${shop.slug}/product/${p.id}`}>
                    {p.image_url ? (
                      <img src={p.image_url} alt={p.name} className="w-full h-32 object-cover" />
                    ) : (
                      <div className="w-full h-32 bg-slate-mid/10 flex items-center justify-center text-xs opacity-50">
                        {t('no_image')}
                      </div>
                    )}
                  </Link>
                  <div className="p-2 flex flex-col gap-1 flex-1">
                    <p className="font-bold text-sm">{p.name}</p>
                    <p className="text-xs">{price} {t('afn')}</p>

                    {variants.length > 0 && (
                      <select
                        value={chosenId || ''}
                        onChange={(e) =>
                          setSelectedVariant((prev) => ({ ...prev, [p.id]: e.target.value }))
                        }
                        className="text-xs px-2 py-1 rounded-lg border border-slate-mid/20 bg-white dark:bg-slate-mid text-slate-mid dark:text-lime-pale"
                      >
                        {variants.map((v) => (
                          <option key={v.id} value={v.id} disabled={v.stock_quantity <= 0}>
                            {v.name}
                            {v.stock_quantity <= 0 ? ' (0)' : ''}
                          </option>
                        ))}
                      </select>
                    )}

                    <p className="text-xs opacity-60">
                      {stock > 0 ? `${t('in_stock')} (${stock})` : t('out_of_stock')}
                    </p>
                    <button
                      disabled={stock <= 0}
                      onClick={() => {
                        addItem(shop.slug, {
                          productId: p.id,
                          variantId: chosenVariant ? chosenVariant.id : null,
                          variantName: chosenVariant ? chosenVariant.name : null,
                          name: p.name,
                          price,
                          quantity: 1,
                          imageUrl: p.image_url
                        })
                      }}
                      className="w-full text-xs rounded py-1 font-bold disabled:opacity-40 mt-auto"
                      style={{ backgroundColor: brand, color: '#202734' }}
                    >
                      {t('add_to_cart')}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}