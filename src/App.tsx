import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from './lib/supabase'
import { useShopStore } from './store/useShopStore'
import Login from './pages/Login'
import Register from './pages/Register'
import ShopSettings from './pages/ShopSettings'
import Products from './pages/Products'
import Storefront from './pages/Storefront'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderConfirm from './pages/OrderConfirm'
import Dashboard from './pages/Dashboard'
import LanguageToggle from './components/LanguageToggle'

function AppRoutes() {
  const { shop, isLoading, clearShop, fetchShop } = useShopStore()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchShop(session.user.id)
      } else {
        clearShop()
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        fetchShop(session.user.id)
      } else {
        clearShop()
      }
    })

    return () => subscription.unsubscribe()
  }, [fetchShop, clearShop])

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <Routes>
      <Route path="/shop/:slug" element={<Storefront />} />
      <Route path="/shop/:slug/product/:id" element={<ProductDetail />} />
      <Route path="/shop/:slug/cart" element={<Cart />} />
      <Route path="/shop/:slug/checkout" element={<Checkout />} />
      <Route path="/shop/:slug/order/:orderId" element={<OrderConfirm />} />
      <Route path="/login" element={!shop ? <Login /> : <Navigate to="/dashboard" />} />
      <Route path="/register" element={!shop ? <Register /> : <Navigate to="/dashboard" />} />
      <Route path="/settings" element={<ShopSettings />} />
      <Route path="/products" element={shop ? <Products /> : <Navigate to="/settings" />} />
      <Route path="/dashboard" element={shop ? <Dashboard /> : <Navigate to="/settings" />} />
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  )
}

function Header() {
  const { shop, clearShop } = useShopStore()
  const { t } = useTranslation()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    clearShop()
    navigate('/login')
  }

  if (!shop) {
    return null
  }

  return (
    <header className="bg-slate-mid text-lime-pale p-4 rounded-b-xl shadow-md flex items-center justify-between flex-wrap gap-2">
      <h1 className="text-xl font-bold">Dukanak</h1>
      <nav className="flex gap-4 text-sm items-center flex-wrap">
        <Link to="/dashboard" className="hover:underline">{t('dashboard')}</Link>
        <Link to="/products" className="hover:underline">{t('products')}</Link>
        <Link to="/settings" className="hover:underline">{t('settings')}</Link>
        <Link to={`/shop/${shop.slug}`} className="hover:underline">{t('view_shop')}</Link>
        <LanguageToggle />
        <button onClick={handleSignOut} className="hover:underline text-lime-soft font-bold">
          {t('sign_out')}
        </button>
      </nav>
    </header>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 p-4">
          <AppRoutes />
        </main>
      </div>
    </BrowserRouter>
  )
}