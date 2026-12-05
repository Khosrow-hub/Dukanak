import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import LanguageToggle from './components/LanguageToggle'
import { ShopProvider, useShop } from './context/ShopContext'
import { t } from './i18n'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import ShopSettings from './pages/ShopSettings'
import Storefront from './pages/Storefront'
import Checkout from './pages/Checkout'

function AppContent() {
  const { user, loading } = useShop()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-mint dark:bg-navy text-slate dark:text-mint">
        <p>{t('auth.loading')}</p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-mint text-slate dark:bg-navy dark:text-mint">
        <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate/80 backdrop-blur border-b border-slate/10 dark:border-mint/10">
          <div className="px-4 py-3 flex items-center justify-between">
            <div className="text-base font-extrabold tracking-wide">{t('common.brand')}</div>
            <LanguageToggle />
          </div>
        </header>
        <main className="flex-1 px-4 pt-4 pb-10">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-mint text-slate dark:bg-navy dark:text-mint">
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate/80 backdrop-blur border-b border-slate/10 dark:border-mint/10">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="text-base font-extrabold tracking-wide">{t('common.brand')}</div>
          <LanguageToggle />
        </div>
      </header>

      <main className="flex-1 px-4 pt-4 pb-28">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/settings" element={<ShopSettings />} />
          <Route path="/shop/:slug" element={<Storefront />} />
          <Route path="/shop/:slug/checkout" element={<Checkout />} />
        </Routes>
      </main>

      <Navbar />
    </div>
  )
}

export default function App() {
  return (
    <ShopProvider>
      <AppContent />
    </ShopProvider>
  )
}