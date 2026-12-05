import { useState, useEffect } from 'react'
import { useShop } from '../context/ShopContext'
import { supabase } from '../lib/supabase'
import { t } from '../i18n'
import ProductCard from '../components/ProductCard'
import ProductForm from '../components/ProductForm'

export default function Products() {
  const { shop } = useShop()
  const [products, setProducts] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (shop) fetchProducts()
  }, [shop])

  async function fetchProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('shop_id', shop.id)
      .order('created_at', { ascending: false })

    if (!error) setProducts(data)
    setLoading(false)
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure?')) return
    await supabase.from('products').delete().eq('id', id)
    fetchProducts()
  }

  function handleEdit(product) {
    setEditingProduct(product)
    setShowForm(true)
  }

  function handleFormClose() {
    setShowForm(false)
    setEditingProduct(null)
    fetchProducts()
  }

  if (loading) return <div className="p-4 text-center">{t('auth.loading')}</div>

  return (
    <div className="max-w-md mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold">{t('page.products')}</h1>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 rounded-lg bg-leaf text-navy font-bold text-sm"
          >
            + {t('products.addNew')}
          </button>
        )}
      </div>

      {showForm && (
        <ProductForm
          shopId={shop.id}
          initialData={editingProduct}
          onSave={handleFormClose}
          onCancel={() => setShowForm(false)}
        />
      )}

      <div className="space-y-3">
        {products.length === 0 ? (
          <div className="text-center py-10 text-slate/60 dark:text-mint/60">
            {t('products.noProducts')}
          </div>
        ) : (
          products.map(p => (
            <ProductCard 
              key={p.id} 
              product={p} 
              onEdit={handleEdit} 
              onDelete={handleDelete} 
            />
          ))
        )}
      </div>
    </div>
  )
}