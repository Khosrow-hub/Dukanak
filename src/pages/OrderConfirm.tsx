
import { Link, useParams } from 'react-router-dom'

export default function OrderConfirm() {
  const { slug, orderId } = useParams()

  return (
    <div className="min-h-screen bg-lime-pale dark:bg-slate-mid flex items-center justify-center p-4">
      <div className="bg-white dark:bg-ink-dark rounded-xl p-6 max-w-md w-full text-center border border-slate-mid/10">
        <h1 className="text-xl font-bold mb-2">Order placed</h1>
        <p className="text-sm opacity-70 mb-4">
          Order number: {String(orderId).slice(0, 8)}
        </p>
        <p className="text-sm opacity-70 mb-6">
          The seller has your order. A WhatsApp message was also opened so you can send it directly.
        </p>
        <Link
          to={`/shop/${slug}`}
          className="block bg-lime-soft text-ink-dark rounded-lg py-2 font-bold"
        >
          Back to shop
        </Link>
      </div>
    </div>
  )
}