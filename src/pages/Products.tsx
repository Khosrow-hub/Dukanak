import { useEffect, useState } from 'react'
import imageCompression from 'browser-image-compression'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import { useShopStore } from '../store/useShopStore'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

interface Product {
  id: string
  shop_id: string
  name: string
  description: string | null
  price_afn: number
  image_url: string | null
  category: string | null
  in_stock: boolean
  stock_quantity: number
}

interface Category {
  id: string
  shop_id: string
  name: string
}

interface Variant {
  id: string
  product_id: string
  name: string
  price_afn: number
  stock_quantity: number
}

interface Movement {
  id: string
  product_id: string
  variant_id: string | null
  delta: number
  reason: string
  created_at: string
}

export default function Products() {
  const { shop } = useShopStore()
  const { t, i18n } = useTranslation()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [variantsByProduct, setVariantsByProduct] = useState<Record<string, Variant[]>>({})
  const [movements, setMovements] = useState<Movement[]>([])
  const [historyProductId, setHistoryProductId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('')
  const [newCategory, setNewCategory] = useState('')
  const [stockQuantity, setStockQuantity] = useState('1')
  const [imageFile, setImageFile] = useState<File | null>(null)

  const [variantProductId, setVariantProductId] = useState<string | null>(null)
  const [variantName, setVariantName] = useState('')
  const [variantPrice, setVariantPrice] = useState('')
  const [variantStock, setVariantStock] = useState('0')

  const loadProducts = async () => {
    if (!shop) return
    setLoading(true)
    const { data, error: loadError } = await supabase
      .from('products')
      .select('*')
      .eq('shop_id', shop.id)
      .order('created_at', { ascending: false })

    if (loadError) {
      setError(loadError.message)
    } else {
      setProducts(data || [])
      await loadVariants(data || [])
    }
    setLoading(false)
  }

  const loadVariants = async (list: Product[]) => {
    if (list.length === 0) {
      setVariantsByProduct({})
      return
    }
    const ids = list.map((p) => p.id)
    const { data } = await supabase
      .from('product_variants')
      .select('*')
      .in('product_id', ids)
      .order('name')
    const grouped: Record<string, Variant[]> = {}
    for (const v of data || []) {
      if (!grouped[v.product_id]) grouped[v.product_id] = []
      grouped[v.product_id].push(v)
    }
    setVariantsByProduct(grouped)
  }

  const loadCategories = async () => {
    if (!shop) return
    const { data } = await supabase
      .from('categories')
      .select('*')
      .eq('shop_id', shop.id)
      .order('name')
    setCategories(data || [])
  }

  useEffect(() => {
    loadProducts()
    loadCategories()
  }, [shop])

  const toggleHistory = async (productId: string) => {
    if (historyProductId === productId) {
      setHistoryProductId(null)
      setMovements([])
      return
    }
    setHistoryProductId(productId)
    const { data } = await supabase
      .from('inventory_movements')
      .select('*')
      .eq('product_id', productId)
      .order('created_at', { ascending: false })
      .limit(20)
    setMovements(data || [])
  }

  const resetForm = () => {
    setEditingId(null)
    setName('')
    setDescription('')
    setPrice('')
    setCategory('')
    setStockQuantity('1')
    setImageFile(null)
  }

  const startEdit = (p: Product) => {
    setEditingId(p.id)
    setName(p.name)
    setDescription(p.description || '')
    setPrice(String(p.price_afn))
    setCategory(p.category || '')
    setStockQuantity(String(p.stock_quantity ?? 1))
    setImageFile(null)
  }

  const handleAddCategory = async () => {
    if (!shop) return
    const clean = newCategory.trim()
    if (!clean) return
    const { error: insertError } = await supabase
      .from('categories')
      .insert({ shop_id: shop.id, name: clean })
    if (insertError) {
      if (!insertError.message.toLowerCase().includes('duplicate')) {
        setError(insertError.message)
      }
    } else {
      setCategory(clean)
    }
    setNewCategory('')
    await loadCategories()
  }

  const handleDeleteCategory = async (id: string) => {
    const target = categories.find((c) => c.id === id)
    if (!target) return

    await supabase
      .from('products')
      .update({ category: null })
      .eq('shop_id', target.shop_id)
      .eq('category', target.name)

    const { error: delError } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)

    if (delError) {
      setError(delError.message)
    } else {
      await loadCategories()
      await loadProducts()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!shop) return
    setSaving(true)
    setError('')

    let imageUrl: string | null = null

    if (editingId) {
      const existing = products.find((p) => p.id === editingId)
      imageUrl = existing?.image_url || null
    }

    if (imageFile) {
      const compressed = await imageCompression(imageFile, {
        maxSizeMB: 0.2,
        maxWidthOrHeight: 1000,
        useWebWorker: true
      })
      const filePath = `${shop.id}/${Date.now()}.jpg`
      const { error: uploadError } = await supabase.storage
        .from('product_images')
        .upload(filePath, compressed)

      if (uploadError) {
        setError(uploadError.message)
        setSaving(false)
        return
      }
      const { data: urlData } = supabase.storage
        .from('product_images')
        .getPublicUrl(filePath)
      imageUrl = urlData.publicUrl
    }

    const qty = Number(stockQuantity)
    const payload = {
      shop_id: shop.id,
      name: name.trim(),
      description: description.trim() || null,
      price_afn: Number(price),
      image_url: imageUrl,
      category: category.trim() || null,
      stock_quantity: qty,
      in_stock: qty > 0
    }

    if (editingId) {
      const { error: updateError } = await supabase
        .from('products')
        .update(payload)
        .eq('id', editingId)
      if (updateError) {
        setError(updateError.message)
        setSaving(false)
        return
      }
    } else {
      const { error: insertError } = await supabase
        .from('products')
        .insert(payload)
      if (insertError) {
        setError(insertError.message)
        setSaving(false)
        return
      }
    }

    resetForm()
    await loadProducts()
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(t('confirm_delete'))
    if (!confirmed) return

    const target = products.find((p) => p.id === id)

    if (target?.image_url) {
      const marker = '/product_images/'
      const idx = target.image_url.indexOf(marker)
      if (idx !== -1) {
        const filePath = target.image_url.slice(idx + marker.length)
        await supabase.storage.from('product_images').remove([filePath])
      }
    }

    const { error: deleteError } = await supabase
      .from('products')
      .delete()
      .eq('id', id)
    if (deleteError) {
      setError(deleteError.message)
    } else {
      await loadProducts()
    }
  }

  const handleAddVariant = async (productId: string) => {
    if (!variantName.trim()) return
    const { error: insertError } = await supabase
      .from('product_variants')
      .insert({
        product_id: productId,
        name: variantName.trim(),
        price_afn: Number(variantPrice),
        stock_quantity: Number(variantStock)
      })

    if (insertError) {
      setError(insertError.message)
      return
    }

    setVariantName('')
    setVariantPrice('')
    setVariantStock('0')
    setVariantProductId(null)
    await loadProducts()
  }

  const handleDeleteVariant = async (variantId: string) => {
    const { error: delError } = await supabase
      .from('product_variants')
      .delete()
      .eq('id', variantId)
    if (delError) {
      setError(delError.message)
    } else {
      await loadProducts()
    }
  }

  const isRtl = i18n.language !== 'en'
  const tile = 'bg-white dark:bg-ink-dark rounded-2xl border border-slate-mid/15 shadow-sm p-4'

  return (
    <div className="max-w-3xl mx-auto" dir={isRtl ? 'rtl' : 'ltr'}>
      <h2 className="text-2xl font-bold mb-4">{t('products')}</h2>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-xl mb-4 text-sm">{error}</div>
      )}

      <div className={`${tile} mb-4`}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label={t('name')} value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label={t('price_afn')} type="number" value={price} onChange={(e) => setPrice(e.target.value)} required />

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium opacity-70">{t('category')}</label>
              <div className="relative">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full appearance-none px-3 py-2 pr-8 rounded-xl border border-slate-mid/20 bg-white dark:bg-slate-mid text-slate-mid dark:text-lime-pale text-sm focus:outline-none focus:ring-2 focus:ring-lime-soft"
                >
                  <option value="">None</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name} className="bg-white dark:bg-slate-mid text-slate-mid dark:text-lime-pale">
                      {c.name}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs opacity-60">
                  ▾
                </span>
              </div>
              <div className="flex gap-2 mt-1">
                <input
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="New category"
                  className="flex-1 px-2 py-1 rounded-lg border border-slate-mid/20 bg-white dark:bg-slate-mid text-slate-mid dark:text-lime-pale text-xs focus:outline-none focus:ring-2 focus:ring-lime-soft"
                />
                <button
                  type="button"
                  onClick={handleAddCategory}
                  className="text-xs px-2 py-1 rounded-lg bg-slate-mid text-lime-pale font-bold"
                >
                  Add
                </button>
              </div>
            </div>

            <Input label={t('stock_quantity')} type="number" min="0" value={stockQuantity} onChange={(e) => setStockQuantity(e.target.value)} required />
          </div>

          <Input label={t('description')} value={description} onChange={(e) => setDescription(e.target.value)} />

          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium opacity-70">{t('photo')}</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="text-sm"
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? t('saving') : editingId ? t('update_product') : t('add_product')}
            </Button>
            {editingId && (
              <Button type="button" variant="secondary" onClick={resetForm}>
                {t('cancel_edit')}
              </Button>
            )}
          </div>
        </form>
      </div>

      {categories.length > 0 && (
        <div className={`${tile} mb-4`}>
          <p className="text-sm font-bold mb-2">Categories</p>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center gap-2 bg-slate-mid/10 rounded-full px-3 py-1 text-xs">
                <span>{c.name}</span>
                <button onClick={() => handleDeleteCategory(c.id)} className="text-red-600 font-bold">x</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={tile}>
        <h3 className="text-lg font-bold mb-3">{t('your_products')} ({products.length})</h3>
        {loading ? (
          <p className="text-sm opacity-60">{t('loading')}...</p>
        ) : products.length === 0 ? (
          <p className="text-sm opacity-60">{t('no_products_yet')}</p>
        ) : (
          <div className="flex flex-col gap-3">
            {products.map((p) => {
              const variants = variantsByProduct[p.id] || []
              return (
                <div key={p.id} className="border border-slate-mid/15 rounded-xl p-3 flex flex-col gap-3">
                  <div className="flex gap-3 items-start">
                    {p.image_url && (
                      <img
                        src={p.image_url}
                        alt={p.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-bold truncate">{p.name}</p>
                      <p className="text-sm">{p.price_afn} {t('afn')}</p>
                      {p.category && <p className="text-xs opacity-60">{p.category}</p>}
                      <p className="text-xs opacity-60">{t('stock')}: {p.stock_quantity}</p>
                    </div>
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => startEdit(p)}
                        className="text-xs text-lime-soft font-bold"
                      >
                        {t('edit')}
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="text-xs text-red-600"
                      >
                        {t('delete')}
                      </button>
                      <button
                        onClick={() => setVariantProductId(variantProductId === p.id ? null : p.id)}
                        className="text-xs text-slate-mid dark:text-lime-pale font-bold"
                      >
                        Variants
                      </button>
                      <button
                        onClick={() => toggleHistory(p.id)}
                        className="text-xs text-slate-mid dark:text-lime-pale font-bold"
                      >
                        History
                      </button>
                    </div>
                  </div>

                  {variants.length > 0 && (
                    <div className="border-t border-slate-mid/10 pt-2 flex flex-col gap-1">
                      {variants.map((v) => (
                        <div key={v.id} className="flex justify-between text-xs items-center gap-2">
                          <span className="flex-1">{v.name}</span>
                          <span>{v.price_afn} {t('afn')}</span>
                          <span className="opacity-60 w-8 text-end">{v.stock_quantity}</span>
                          <button
                            onClick={() => handleDeleteVariant(v.id)}
                            className="text-red-600 font-bold"
                          >
                            x
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {variantProductId === p.id && (
                    <div className="border-t border-slate-mid/10 pt-2 flex flex-col gap-2">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <input
                          placeholder="Size or name"
                          value={variantName}
                          onChange={(e) => setVariantName(e.target.value)}
                          className="px-2 py-1 rounded-lg border border-slate-mid/20 bg-white dark:bg-slate-mid text-slate-mid dark:text-lime-pale text-xs"
                        />
                        <input
                          placeholder="Price"
                          type="number"
                          value={variantPrice}
                          onChange={(e) => setVariantPrice(e.target.value)}
                          className="px-2 py-1 rounded-lg border border-slate-mid/20 bg-white dark:bg-slate-mid text-slate-mid dark:text-lime-pale text-xs"
                        />
                        <input
                          placeholder="Stock"
                          type="number"
                          value={variantStock}
                          onChange={(e) => setVariantStock(e.target.value)}
                          className="px-2 py-1 rounded-lg border border-slate-mid/20 bg-white dark:bg-slate-mid text-slate-mid dark:text-lime-pale text-xs"
                        />
                      </div>
                      <button
                        onClick={() => handleAddVariant(p.id)}
                        className="text-xs px-3 py-1.5 rounded-lg bg-lime-soft text-ink-dark font-bold self-start"
                      >
                        Add variant
                      </button>
                    </div>
                  )}

                  {historyProductId === p.id && (
                    <div className="border-t border-slate-mid/10 pt-2 flex flex-col gap-1">
                      <p className="text-xs font-bold mb-1">Stock history</p>
                      {movements.length === 0 ? (
                        <p className="text-xs opacity-60">No movements yet</p>
                      ) : (
                        movements.map((m) => (
                          <div key={m.id} className="flex justify-between text-xs">
                            <span className="opacity-60">{new Date(m.created_at).toLocaleString()}</span>
                            <span className={m.delta > 0 ? 'text-lime-soft font-bold' : 'text-red-400 font-bold'}>
                              {m.delta > 0 ? '+' : ''}{m.delta}
                            </span>
                            <span className="opacity-60">{m.reason}</span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}