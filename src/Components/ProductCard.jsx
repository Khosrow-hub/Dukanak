import { t } from '../i18n'

export default function ProductCard({ product, onEdit, onDelete }) {
  return (
    <div className="bg-white dark:bg-slate rounded-2xl p-4 shadow-sm border border-slate/10 dark:border-mint/10 flex gap-4">
      <div className="w-20 h-20 rounded-xl bg-slate/5 dark:bg-navy overflow-hidden flex-shrink-0">
        {product.image_url ? (
          <img 
            src={product.image_url} 
            alt={product.name} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate/30 dark:text-mint/30">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
          </div>
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-slate dark:text-mint truncate">{product.name}</h3>
        <p className="text-sm text-leaf font-bold mt-1">{product.price_afn} AFN</p>
        <p className="text-xs text-slate/60 dark:text-mint/60 mt-1">
          {product.in_stock ? t('products.inStock') : t('products.outOfStock')}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <button 
          onClick={() => onEdit(product)}
          className="text-xs px-3 py-1 rounded-lg bg-slate/10 dark:bg-mint/10 text-slate dark:text-mint"
        >
          {t('products.edit')}
        </button>
        <button 
          onClick={() => onDelete(product.id)}
          className="text-xs px-3 py-1 rounded-lg bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
        >
          {t('products.delete')}
        </button>
      </div>
    </div>
  )
}