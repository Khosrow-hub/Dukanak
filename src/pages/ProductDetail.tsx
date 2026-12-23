import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import { useCartStore } from '../store/useCartStore'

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

interface Variant {
  id: string
  product_id: string
  name: string
  price_afn: number
  stock_quantity: number
}

export default function ProductDetail() {
  const { slug, id } = useParams()
  const { t, i18n } = useTranslation()
  const { addItem } = useCartStore()
  const [product, setProduct] = useState<Product | null>(null)
  const [variants, setVariants] = useState<Variant[]>([])
  const [chosenId, setChosenId] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError('')
      const { data, error: loadError } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .maybeSingle()

      if (loadError) {
        setError(loadError.message)
        setLoading(false)
        return
      }
      if (!data) {
        setError(t('product_not_found'))
        setLoading(false)
        return
      }
      setProduct(data)

      const { data: variantData } = await supabase
        .from('product_variants')
        .select('*')
        .eq('product_id', data.id)
        .order('name')

      const list = variantData || []
      setVariants(list)
      const first = list.find((v) => v.stock_quantity > 0) || list[0]
      if (first) setChosenId(first.id)

      setLoading(false)
    }
    load()
  }, [id, t])

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  const isRtl = i18n.language !== 'en'

  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4 text-center" dir={isRtl ? 'rtl' : 'ltr'}>
        <p>{error || t('product_not_found')}</p>
        <Link to={`/shop/${slug}`} className="text-lime-soft font-bold">{t('back')}</Link>
      </div>
    )
  }

  const chosen = variants.find((v) => v.id === chosenId) || null
  const price = chosen ? chosen.price_afn : product.price_afn
  const stock = chosen ? chosen.stock_quantity : product.stock_quantity

  return (
    <div className="min-h-screen bg-lime-pale dark:bg-slate-mid" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="max-w-md mx-auto p-4">
        <Link to={`/shop/${slug}`} className="text-sm text-lime-soft font-bold">
          {t('back')}
        </Link>

        <div className="mt-4 bg-white dark:bg-ink-dark rounded-xl overflow-hidden border border-slate-mid/10">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="w-full h-64 object-cover" />
          ) : (
            <div className="w-full h-64 bg-slate-mid/10 flex items-center justify-center text-xs opacity-50">
              {t('no_image')}
            </div>
          )}

          <div className="p-4">
            <h1 className="text-xl font-bold">{product.name}</h1>
            <p className="text-lg mt-1">{price} {t('afn')}</p>
            {product.category && (
              <p className="text-xs opacity-60 mt-1">{product.category}</p>
            )}

            {variants.length > 0 && (
              <div className="mt-3">
                <label className="text-xs opacity-60 block mb-1">Variant</label>
                <select
                  value={chosenId}
                  onChange={(e) => setChosenId(e.target.value)}
                  className="w-full text-sm px-3 py-2 rounded-xl border border-slate-mid/20 bg-white dark:bg-slate-mid text-slate-mid dark:text-lime-pale"
                >
                  {variants.map((v) => (
                    <option key={v.id} value={v.id} disabled={v.stock_quantity <= 0}>
                      {v.name} ({v.price_afn} {t('afn')}){v.stock_quantity <= 0 ? ' - 0' : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <p className="text-sm mt-3">
              {stock > 0 ? `${t('in_stock')} (${stock})` : t('out_of_stock')}
            </p>

            <button
              disabled={stock <= 0}
              onClick={() =>
                addItem(slug || '', {
                  productId: product.id,
                  variantId: chosen ? chosen.id : null,
                  variantName: chosen ? chosen.name : null,
                  name: product.name,
                  price,
                  quantity: 1,
                  imageUrl: product.image_url
                })
              }
              className="w-full mt-4 text-sm bg-lime-soft text-ink-dark rounded-lg py-2 font-bold disabled:opacity-40"
            >
              {t('add_to_cart')}
            </button>

            {product.description && (
              <div className="mt-4">
                <p className="font-bold text-sm">{t('description')}</p>
                <p className="text-sm opacity-80">{product.description}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}