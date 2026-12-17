
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'

interface Product {
  id: string
  name: string
  description: string | null
  price_afn: number
  image_url: string | null
  category: string | null
  in_stock: boolean
}

export default function ProductDetail() {
  const { slug, id } = useParams()
  const { t, i18n } = useTranslation()
  const [product, setProduct] = useState<Product | null>(null)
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
      } else if (!data) {
        setError(t('product_not_found'))
      } else {
        setProduct(data)
      }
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
            <p className="text-lg mt-1">{product.price_afn} {t('afn')}</p>
            {product.category && (
              <p className="text-xs opacity-60 mt-1">{product.category}</p>
            )}
            <p className="text-sm mt-2">
              {product.in_stock ? t('in_stock') : t('out_of_stock')}
            </p>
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