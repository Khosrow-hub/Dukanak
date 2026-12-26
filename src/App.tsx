import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from './lib/supabase'
import { useShopStore } from './store/useShopStore'
import Landing from './pages/Landing'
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
import OrderDetail from './pages/OrderDetail'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Upgrade from './pages/Upgrade'
import Admin from './pages/Admin'
import Customers from './pages/Customers'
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
      <Route path="/" element={<Landing />} />
      <Route path="/shop/:slug" element={<Storefront />} />
      <Route path="/shop/:slug/product/:id" element={<ProductDetail />} />
      <Route path="/shop/:slug/cart" element={<Cart />} />
      <Route path="/shop/:slug/checkout" element={<Checkout />} />
      <Route path="/shop/:slug/order/:orderId" element={<OrderConfirm />} />

      <Route path="/app/login" element={!shop ? <Login /> : <Navigate to="/app/dashboard" />} />
      <Route path="/app/register" element={!shop ? <Register /> : <Navigate to="/app/dashboard" />} />
      <Route path="/app/forgot-password" element={<ForgotPassword />} />
      <Route path="/app/reset-password" element={<ResetPassword />} />
      <Route path="/app/settings" element={<ShopSettings />} />
      <Route path="/app/upgrade" element={shop ? <Upgrade /> : <Navigate to="/app/settings" />} />
      <Route path="/app/products" element={shop ? <Products /> : <Navigate to="/app/settings" />} />
      <Route path="/app/customers" element={shop ? <Customers /> : <Navigate to="/app/settings" />} />
      <Route path="/app/orders/:id" element={shop ? <OrderDetail /> : <Navigate to="/app/settings" />} />
      <Route path="/app/dashboard" element={shop ? <Dashboard /> : <Navigate to="/app/settings" />} />
      <Route path="/app/admin" element={shop ? <Admin /> : <Navigate to="/app/settings" />} />

      <Route path="/login" element={<Navigate to="/app/login" />} />
      <Route path="/register" element={<Navigate to="/app/register" />} />
      <Route path="/forgot-password" element={<Navigate to="/app/forgot-password" />} />
      <Route path="/reset-password" element={<Navigate to="/app/reset-password" />} />
      <Route path="/dashboard" element={<Navigate to="/app/dashboard" />} />
      <Route path="/products" element={<Navigate to="/app/products" />} />
      <Route path="/customers" element={<Navigate to="/app/customers" />} />
      <Route path="/settings" element={<Navigate to="/app/settings" />} />
      <Route path="/upgrade" element={<Navigate to="/app/upgrade" />} />
      <Route path="/admin" element={<Navigate to="/app/admin" />} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}

function Header() {
  const { shop, clearShop } = useShopStore()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [isAdmin, setIsAdmin] = useState(false)
  const [newOrders, setNewOrders] = useState(0)

  useEffect(() => {
    const checkAdmin = async () => {
      const { data } = await supabase.rpc('is_platform_admin')
      setIsAdmin(!!data)
    }
    if (shop) checkAdmin()
  }, [shop])

  useEffect(() => {
    if (!shop) return
    const countNew = async () => {
      const { count } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('shop_id', shop.id)
        .eq('status', 'new')
      setNewOrders(count || 0)
    }
    countNew()
    const timer = setInterval(countNew, 30000)
    return () => clearInterval(timer)
  }, [shop])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    clearShop()
    navigate('/app/login')
  }

  if (!shop) return null
  if (location.pathname.startsWith('/shop/')) return null
  if (location.pathname === '/') return null

  return (
    <header className="bg-slate-mid text-lime-pale shadow-md">
      <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold tracking-tight">Dukanak</h1>

        <nav className="flex items-center gap-1 text-sm flex-wrap">
          <Link to="/app/dashboard" className="px-3 py-1.5 rounded-full hover:bg-lime-soft hover:text-ink-dark transition-colors flex items-center gap-1.5">
            {t('dashboard')}
            {newOrders > 0 && (
              <span className="bg-lime-soft text-ink-dark text-[10px] font-bold rounded-full px-1.5 py-0.5 leading-none">
                {newOrders}
              </span>
            )}
          </Link>
          <Link to="/app/products" className="px-3 py-1.5 rounded-full hover:bg-lime-soft hover:text-ink-dark transition-colors">
            {t('products')}
          </Link>
          <Link to="/app/customers" className="px-3 py-1.5 rounded-full hover:bg-lime-soft hover:text-ink-dark transition-colors">
            {t('customers')}
          </Link>
          <Link to="/app/settings" className="px-3 py-1.5 rounded-full hover:bg-lime-soft hover:text-ink-dark transition-colors">
            {t('settings')}
          </Link>
          <Link to="/app/upgrade" className="px-3 py-1.5 rounded-full hover:bg-lime-soft hover:text-ink-dark transition-colors">
            {t('upgrade')}
          </Link>
          <Link to={`/shop/${shop.slug}`} className="px-3 py-1.5 rounded-full hover:bg-lime-soft hover:text-ink-dark transition-colors">
            {t('view_shop')}
          </Link>
          {isAdmin && (
            <Link to="/app/admin" className="px-3 py-1.5 rounded-full bg-lime-soft text-ink-dark font-bold">
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageToggle />
          <button
            onClick={handleSignOut}
            className="text-sm px-3 py-1.5 rounded-full bg-lime-soft text-ink-dark font-bold hover:opacity-90 transition-opacity"
          >
            {t('sign_out')}
          </button>
        </div>
      </div>
    </header>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-lime-pale dark:bg-slate-mid">
        <Header />
        <main className="flex-1">
          <AppRoutes />
        </main>
      </div>
    </BrowserRouter>
  )
}