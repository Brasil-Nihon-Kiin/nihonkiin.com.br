"use client"

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"

import { WithReactChildren } from "@types"

export type CartItem = {
  productId: number
  slug: string
  name: string
  priceCents: number
  imageUrl: string
  quantity: number
}

type CartContextValue = {
  items: CartItem[]
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void
  removeItem: (productId: number) => void
  setQuantity: (productId: number, quantity: number) => void
  clear: () => void
  totalCents: number
  totalQuantity: number
}

const CartContext = createContext<CartContextValue | null>(null)

const STORAGE_KEY = "b_store_cart"

export function CartProvider({ children }: WithReactChildren) {
  const [items, setItems] = useState<CartItem[]>([])
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    // One-time hydration from localStorage: SSR has no access to it, so this
    // can't be a lazy useState initializer without a server/client mismatch.
    const stored = localStorage.getItem(STORAGE_KEY)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (stored) setItems(JSON.parse(stored))
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items, hydrated])

  const value = useMemo<CartContextValue>(() => {
    function addItem(item: Omit<CartItem, "quantity">, quantity = 1) {
      setItems((current) => {
        const existing = current.find((i) => i.productId === item.productId)
        if (existing) {
          return current.map((i) =>
            i.productId === item.productId
              ? { ...i, quantity: i.quantity + quantity }
              : i,
          )
        }
        return [...current, { ...item, quantity }]
      })
    }

    function removeItem(productId: number) {
      setItems((current) => current.filter((i) => i.productId !== productId))
    }

    function setQuantity(productId: number, quantity: number) {
      if (quantity < 1) return removeItem(productId)
      setItems((current) =>
        current.map((i) => (i.productId === productId ? { ...i, quantity } : i)),
      )
    }

    function clear() {
      setItems([])
    }

    const totalCents = items.reduce(
      (total, item) => total + item.priceCents * item.quantity,
      0,
    )
    const totalQuantity = items.reduce((total, item) => total + item.quantity, 0)

    return { items, addItem, removeItem, setQuantity, clear, totalCents, totalQuantity }
  }, [items])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error("useCart must be used within a CartProvider")
  return context
}
