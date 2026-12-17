
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartItem {
  productId: string
  name: string
  price: number
  quantity: number
  imageUrl: string | null
}

interface CartState {
  items: CartItem[]
  shopSlug: string | null
  addItem: (shopSlug: string, item: CartItem) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  totalItems: () => number
  totalPrice: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      shopSlug: null,
      addItem: (shopSlug, item) => {
        const state = get()
        if (state.shopSlug && state.shopSlug !== shopSlug) {
          set({ items: [item], shopSlug })
          return
        }
        const existing = state.items.find((i) => i.productId === item.productId)
        if (existing) {
          set({
            shopSlug,
            items: state.items.map((i) =>
              i.productId === item.productId
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            )
          })
        } else {
          set({ shopSlug, items: [...state.items, item] })
        }
      },
      removeItem: (productId) =>
        set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),
      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items: quantity <= 0
            ? state.items.filter((i) => i.productId !== productId)
            : state.items.map((i) =>
                i.productId === productId ? { ...i, quantity } : i
              )
        })),
      clearCart: () => set({ items: [], shopSlug: null }),
      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
      totalPrice: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0)
    }),
    { name: 'dukanak-cart' }
  )
)