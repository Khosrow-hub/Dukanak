import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import { t } from './i18n'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import ShopSettings from './pages/ShopSettings'
import Storefront from './pages/Storefront'
import Checkout from './pages/Checkout'

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-mint text-slate dark:bg-navy dark:text-mint">
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate/80 backdrop-blur border-b border-slate/10 dark:border-mint/10">
        <div className="px-4 py-3 text-center text-base font-extrabold tracking-wide">
          {t('common.brand')}
        </div>
      </header>

      <main className="flex-1 px-4 pt-4 pb-28">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/settings" element={<ShopSettings />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/shop/:slug" element={<Storefront />} />
          <Route path="/shop/:slug/checkout" element={<Checkout />} />
        </Routes>
      </main>

      <Navbar />
    </div>
  )
}