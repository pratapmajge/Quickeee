import { createContext, useContext, useState, useEffect } from 'react'

const CartContext = createContext()

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('cart')
    return saved ? JSON.parse(saved) : []
  })

  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    const saved = localStorage.getItem('coupon')
    return saved ? JSON.parse(saved) : null
  })

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    if (appliedCoupon) {
      localStorage.setItem('coupon', JSON.stringify(appliedCoupon))
    } else {
      localStorage.removeItem('coupon')
    }
  }, [appliedCoupon])

  const addToCart = (product, variant) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(
        item => item.id === product.id && item.variant === variant
      )
      
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id && item.variant === variant
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      
      return [...prevCart, { ...product, variant, quantity: 1 }]
    })
  }

  const updateQuantity = (itemId, currentVariant, newQuantity) => {
    if (newQuantity < 1) return
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === itemId && item.variant === currentVariant
          ? { ...item, quantity: newQuantity }
          : item
      )
    )
  }

  const removeFromCart = (itemId, currentVariant) => {
    setCart(prevCart =>
      prevCart.filter(item => !(item.id === itemId && item.variant === currentVariant))
    )
  }

  const updateVariant = (itemId, currentVariant, newVariant) => {
    setCart(prevCart => {
      const existingWithNewVariant = prevCart.find(
        item => item.id === itemId && item.variant === newVariant
      )
      
      const currentItem = prevCart.find(
        item => item.id === itemId && item.variant === currentVariant
      )

      if (!currentItem) return prevCart

      if (existingWithNewVariant) {
        return prevCart
          .filter(item => !(item.id === itemId && item.variant === currentVariant))
          .map(item =>
            item.id === itemId && item.variant === newVariant
              ? { ...item, quantity: item.quantity + currentItem.quantity }
              : item
          )
      }

      return prevCart.map(item =>
        item.id === itemId && item.variant === currentVariant
          ? { ...item, variant: newVariant }
          : item
      )
    })
  }

  const applyCoupon = (coupon, orderSubtotal) => {
    if (coupon.type === 'percentage') {
      const calculatedDiscount = Math.round(orderSubtotal * (coupon.discount / 100))
      const finalDiscount = Math.min(calculatedDiscount, coupon.maxDiscount)
      setAppliedCoupon({ ...coupon, discount: finalDiscount })
    } else {
      setAppliedCoupon({ ...coupon, discount: coupon.discount })
    }
  }

  const removeCoupon = () => {
    setAppliedCoupon(null)
  }

  const getCartCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0)
  }

  const clearCart = () => {
    setCart([])
    setAppliedCoupon(null)
  }

  return (
    <CartContext.Provider value={{ cart, addToCart, updateQuantity, removeFromCart, updateVariant, appliedCoupon, applyCoupon, removeCoupon, getCartCount, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
