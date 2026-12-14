
import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import { useShopStore } from './store/useShopStore'
import Login from './pages/Login'
import Register from './pages/Register'

// We will build these later
const Dashboard = () => <div>Dashboard placeholder</div>
const ShopSettings = () => <div>Shop Settings placeholder</div>

function AppRoutes() {
  const { shop, isLoading, setShop, clearShop, fetchShop } = useShopStore()
  const navigate = useNavigate()

  useEffect(() => {
    // Check active sessions and sets the user
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchShop(session.user.id)
      } else {
        clearShop()
      }
    })

    // Listen for changes on auth state (logged in, signed out, etc.)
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
      <Route path="/login" element={!shop ? <Login /> : <Navigate to="/dashboard" />} />
      <Route path="/register" element={!shop ? <Register /> : <Navigate to="/dashboard" />} />
      
      {/* Protected Routes */}
      <Route path="/dashboard" element={shop ? <Dashboard /> : <Navigate to="/login" />} />
      <Route path="/settings" element={shop || supabase.auth.getSession() ? <ShopSettings /> : <Navigate to="/login" />} />
      
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <header className="bg-slate-mid text-lime-pale p-4 rounded-b-xl shadow-md">
          <h1 className="text-xl font-bold">Dukanak</h1>
        </header>
        <main className="flex-1 p-4">
          <AppRoutes />
        </main>
      </div>
    </BrowserRouter>
  )
}