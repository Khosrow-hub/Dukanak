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

export default function Products() {
  const { shop } = useShopStore()
  const { t, i18n } = useTranslation()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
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
    }
    setLoading(false)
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
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-mid/20 bg-lime-pale/40 dark:bg-slate-mid/30 text-sm"
              >
                <option value="">None</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
              <div className="flex gap-2 mt-1">
                <input
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="New category"
                  className="flex-1 px-2 py-1 rounded-lg border border-slate-mid/20 bg-transparent text-xs"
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="border border-slate-mid/15 rounded-xl p-3 flex gap-3 items-start"
              >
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
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}