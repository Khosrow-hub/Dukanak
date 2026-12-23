import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useCartStore } from '../store/useCartStore'

export default function Cart() {
  const { slug } = useParams()
  const { t } = useTranslation()
  const { items, updateQuantity, removeItem, totalPrice } = useCartStore()

  return (
    <div className="min-h-screen bg-lime-pale dark:bg-slate-mid">
      <div className="max-w-md mx-auto p-4">
        <Link to={`/shop/${slug}`} className="text-sm text-lime-soft font-bold">
          {t('back')}
        </Link>

        <h1 className="text-xl font-bold my-4">{t('cart')}</h1>

        {items.length === 0 ? (
          <p className="text-sm opacity-60">{t('empty_cart')}</p>
        ) : (
          <>
            <div className="flex flex-col gap-3">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId || 'none'}`}
                  className="bg-white dark:bg-ink-dark rounded-xl p-3 flex gap-3 items-center border border-slate-mid/10"
                >
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-14 h-14 object-cover rounded" />
                  ) : (
                    <div className="w-14 h-14 bg-slate-mid/10 rounded" />
                  )}
                  <div className="flex-1">
                    <p className="font-bold text-sm">{item.name}</p>
                    {item.variantName && <p className="text-xs opacity-60">{item.variantName}</p>}
                    <p className="text-xs">{item.price} {t('afn')}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity - 1, item.variantId)}
                      className="w-7 h-7 rounded bg-slate-mid/20 font-bold"
                    >
                      -
                    </button>
                    <span className="text-sm w-5 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity + 1, item.variantId)}
                      className="w-7 h-7 rounded bg-slate-mid/20 font-bold"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item.productId, item.variantId)}
                    className="text-xs text-red-600"
                  >
                    X
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-between items-center">
              <p className="font-bold">{t('total')}</p>
              <p className="font-bold">{totalPrice()} {t('afn')}</p>
            </div>

            <Link
              to={`/shop/${slug}/checkout`}
              className="block mt-4 bg-lime-soft text-ink-dark rounded-lg py-2 text-center font-bold"
            >
              {t('go_to_checkout')}
            </Link>
          </>
        )}
      </div>
    </div>
  )
}