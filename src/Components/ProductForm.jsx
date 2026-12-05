import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { t } from '../i18n'

export default function ProductForm({ shopId, initialData, onSave, onCancel }) {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('')
  const [inStock, setInStock] = useState(true)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '')
      setPrice(initialData.price_afn.toString() || '')
      setCategory(initialData.category || '')
      setInStock(initialData.in_stock)
      setImagePreview(initialData.image_url)
    }
  }, [initialData])

  function handleImageChange(e) {
    const file = e.target.files[0]
    if (file) {
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    let imageUrl = initialData?.image_url || ''

    if (imageFile) {
      const fileExt = imageFile.name.split('.').pop()
      const fileName = `${Math.random()}.${fileExt}`
      const filePath = `${shopId}/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('products')
        .upload(filePath, imageFile)

      if (uploadError) {
        alert(uploadError.message)
        setLoading(false)
        return
      }

      const { data: { publicUrl } } = supabase.storage
        .from('products')
        .getPublicUrl(filePath)
      
      imageUrl = publicUrl
    }

    const productData = {
      shop_id: shopId,
      name,
      price_afn: parseFloat(price),
      category,
      in_stock: inStock,
      image_url: imageUrl
    }

    let error
    if (initialData) {
      const res = await supabase.from('products').update(productData).eq('id', initialData.id)
      error = res.error
    } else {
      const res = await supabase.from('products').insert([productData])
      error = res.error
    }

    if (error) {
      alert(error.message)
    } else {
      onSave()
    }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white dark:bg-slate p-4 rounded-2xl shadow-sm border border-slate/10 dark:border-mint/10 space-y-4 mb-6">
      <div>
        <label className="block text-sm mb-1 font-bold">{t('products.name')}</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder={t('products.placeholderName')}
          className="w-full p-3 rounded-lg bg-mint/20 dark:bg-navy border border-slate/20 dark:border-mint/20 focus:outline-none focus:border-leaf"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm mb-1 font-bold">{t('products.price')}</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            className="w-full p-3 rounded-lg bg-mint/20 dark:bg-navy border border-slate/20 dark:border-mint/20 focus:outline-none focus:border-leaf"
          />
        </div>
        <div>
          <label className="block text-sm mb-1 font-bold">{t('products.category')}</label>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder={t('products.placeholderCategory')}
            className="w-full p-3 rounded-lg bg-mint/20 dark:bg-navy border border-slate/20 dark:border-mint/20 focus:outline-none focus:border-leaf"
          />
        </div>
      </div>

      <div className="flex items-center justify-between p-3 bg-mint/20 dark:bg-navy rounded-lg">
        <span className="text-sm font-bold">{t('products.inStock')}</span>
        <button
          type="button"
          onClick={() => setInStock(!inStock)}
          className={`w-12 h-6 rounded-full transition-colors relative ${inStock ? 'bg-leaf' : 'bg-slate/30 dark:bg-mint/30'}`}
        >
          <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${inStock ? 'right-1' : 'right-7'}`} />
        </button>
      </div>

      <div>
        <label className="block text-sm mb-1 font-bold">{t('products.selectImage')}</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="w-full text-sm text-slate/60 dark:text-mint/60 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-bold file:bg-leaf file:text-navy"
        />
        {imagePreview && (
          <img src={imagePreview} alt="preview" className="mt-2 h-20 w-20 object-cover rounded-lg" />
        )}
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 py-3 rounded-lg bg-leaf text-navy font-bold disabled:opacity-50"
        >
          {loading ? t('products.uploading') : t('products.save')}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3 rounded-lg bg-slate/10 dark:bg-mint/10 text-slate dark:text-mint font-bold"
        >
          {t('products.cancel')}
        </button>
      </div>
    </form>
  )
}