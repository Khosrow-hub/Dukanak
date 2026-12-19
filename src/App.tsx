import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom'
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
  const navigate = useNavigate()
  const location = useLocation()

  if (location.pathname.startsWith('/shop/')) {
    return null
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    clearShop()
    navigate('/login')
  }

  return (
    <header className="bg-slate-mid text-lime-pale p-4 rounded-b-xl shadow-md flex items-center justify-between">
      <h1 className="text-xl font-bold">Dukanak</h1>
      {shop && (
        <nav className="flex gap-4 text-sm items-center">
          <Link to="/dashboard" className="hover:underline">Dashboard</Link>
          <Link to="/products" className="hover:underline">Products</Link>
          <Link to="/settings" className="hover:underline">Settings</Link>
          <Link to={`/shop/${shop.slug}`} className="hover:underline">View Shop</Link>
          <button onClick={handleSignOut} className="hover:underline text-lime-soft font-bold">
            Sign out
          </button>
        </nav>
      )}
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