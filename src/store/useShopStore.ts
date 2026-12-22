import { create } from 'zustand'
import { supabase } from '../lib/supabase'

interface Shop {
  id: string
  owner_id: string
  slug: string
  shop_name: string
  shop_name_local: string
  description: string
  city: string
  whatsapp_number: string
  wallet_number: string
  plan: string
  plan_expires_at: string | null
  is_suspended: boolean
}

interface ShopState {
  shop: Shop | null
  isLoading: boolean
  setShop: (shop: Shop | null) => void
  fetchShop: (userId: string) => Promise<void>
  clearShop: () => void
  effectivePlan: () => string
}

export const useShopStore = create<ShopState>((set, get) => ({
  shop: null,
  isLoading: true,
  setShop: (shop) => set({ shop }),
  fetchShop: async (userId: string) => {
    set({ isLoading: true })
    const { data, error } = await supabase
      .from('shops')
      .select('*')
      .eq('owner_id', userId)
      .single()

    if (!error && data) {
      set({ shop: data, isLoading: false })
    } else {
      set({ shop: null, isLoading: false })
    }
  },
  clearShop: () => set({ shop: null, isLoading: false }),
  effectivePlan: () => {
    const shop = get().shop
    if (!shop) return 'free'
    if (shop.plan_expires_at && new Date(shop.plan_expires_at) < new Date()) {
      return 'free'
    }
    return shop.plan || 'free'
  }
}))