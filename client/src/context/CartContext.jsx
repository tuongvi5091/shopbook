import { createContext, useContext, useReducer } from "react"

const CartContext = createContext()

const cartReducer = (state, action) => {
  switch (action.type) {
    case "ADD_TO_CART":
      const existingItem = state.items.find((item) => item.id === action.payload.id)
      if (existingItem) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.id === action.payload. id ? { ...item, quantity: item.quantity + 1 } : item,
          ),
        }
      }
      return {
        ...state,
        items: [...state.items, { ...action.payload, quantity: 1 }],
      }

    case "REMOVE_FROM_CART":
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
      }

    case "UPDATE_QUANTITY":
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload.id ? { ...item, quantity: action.payload.quantity } : item,
        ),
      }

    case "CLEAR_CART":
      return {
        ...state,
        items: [],
      }

    default:
      return state
  }
}

export const CartProvider = ({ children }) => {
  const [cart, dispatch] = useReducer(cartReducer, { items: [] })

  const addToCart = (product) => {
    dispatch({ type: "ADD_TO_CART", payload: product })
  }

  const removeFromCart = (productId) => {
    dispatch({ type: "REMOVE_FROM_CART", payload: productId })
  }

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId)
    } else {
      dispatch({ type: "UPDATE_QUANTITY", payload: { id: productId, quantity } })
    }
  }

  const clearCart = () => {
    dispatch({ type: "CLEAR_CART" })
  }

  const getTotalPrice = () => {
    return cart.items.reduce((total, item) => {
      // Sử dụng giá sau giảm nếu có, ngược lại dùng giá gốc
      const price = item.has_discount ? item.discounted_price : item.price;
      return total + price * item.quantity;
    }, 0)
  }

  const getTotalItems = () => {
    return cart.items.reduce((total, item) => total + item.quantity, 0)
  }

  const getSubtotal = () => {
    return getTotalPrice()
  }

  const getShippingFee = () => {
    return getTotalPrice() > 500000 ? 0 : 30000 // Miễn phí ship nếu > 500k
  }

  const getFinalTotal = () => {
    return getSubtotal() + getShippingFee()
  }

  const getTotalSavings = () => {
    return cart.items.reduce((total, item) => {
      if (item.has_discount && item.original_price) {
        const savings = (item.original_price - item.discounted_price) * item.quantity;
        return total + savings;
      }
      return total;
    }, 0)
  }

  const getOriginalTotal = () => {
    return cart.items.reduce((total, item) => {
      const price = item.original_price || item.price;
      return total + price * item.quantity;
    }, 0)
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalPrice,
        getTotalItems,
        getSubtotal,
        getShippingFee,
        getFinalTotal,
        getTotalSavings,
        getOriginalTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}