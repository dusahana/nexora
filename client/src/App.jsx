import { useCallback, useEffect, useState } from 'react'
import AuthModal from './components/AuthModal'
import CartDrawer from './components/CartDrawer'
import CategoryRow from './components/CategoryRow'
import CheckoutView from './components/CheckoutView'
import Header from './components/Header'
import Hero from './components/Hero'
import OrderHistoryView from './components/OrderHistoryView'
import ProductDetail from './components/ProductDetail'
import PromoBanner from './components/PromoBanner'
import ServiceRow from './components/ServiceRow'
import TrendingProducts from './components/TrendingProducts'
import { fetchCurrentUser, hasSessionHint, logoutUser } from './lib/api'

const CART_STORAGE_KEY = 'nexora_cart'
const USER_STORAGE_KEY = 'nexora_user'

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.price === 'number' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0,
    )
  } catch {
    return []
  }
}

function loadInitialUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (
      parsed &&
      typeof parsed.id === 'string' &&
      typeof parsed.email === 'string' &&
      typeof parsed.name === 'string'
    ) {
      return parsed
    }
    return null
  } catch {
    return null
  }
}

export default function App() {
  const [view, setView] = useState({ page: 'home' })
  const [cart, setCart] = useState(loadInitialCart)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [user, setUser] = useState(loadInitialUser)
  const [authModal, setAuthModal] = useState({
    open: false,
    mode: 'login',
    notice: '',
  })

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [cart])

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
      } else {
        localStorage.removeItem(USER_STORAGE_KEY)
      }
    } catch {
      // Ignore storage errors
    }
  }, [user])

  useEffect(() => {
    if (!hasSessionHint()) return undefined

    let active = true
    fetchCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch(() => {
        // Keep current state if backend is temporarily unreachable
      })
    return () => {
      active = false
    }
  }, [])

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  const handleAddToCart = (product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        )
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity,
        },
      ]
    })
  }

  const handleUpdateQuantity = (productId, nextQuantity) => {
    if (nextQuantity < 1) return
    setCart((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: nextQuantity } : item,
      ),
    )
  }

  const handleRemoveItem = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId))
  }

  const handleSelectProduct = (productId) => {
    setView({ page: 'product', productId })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleNavigateHome = useCallback(() => {
    setView({ page: 'home' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleOpenCheckout = () => {
    setIsCartOpen(false)
    setView({ page: 'checkout' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleOpenOrders = () => {
    setView({ page: 'orders' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleRequireAuth = useCallback((notice = '') => {
    setAuthModal({ open: true, mode: 'login', notice })
  }, [])

  const handleAuthSuccess = (authenticatedUser) => {
    setUser(authenticatedUser)
    setAuthModal({ open: false, mode: 'login', notice: '' })
  }

  const handleLogout = async () => {
    try {
      await logoutUser()
    } catch {
      // Clear local session state even if network request fails
    } finally {
      setUser(null)
      if (view.page === 'orders') {
        setView({ page: 'home' })
      }
    }
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        onNavigateHome={handleNavigateHome}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        user={user}
        onOpenAuth={(mode) => setAuthModal({ open: true, mode, notice: '' })}
        onLogout={handleLogout}
        onOpenOrders={handleOpenOrders}
      />

      <main className="flex-1">
        {view.page === 'product' ? (
          <ProductDetail
            key={view.productId}
            productId={view.productId}
            onBack={handleNavigateHome}
            onAddToCart={handleAddToCart}
          />
        ) : view.page === 'checkout' ? (
          <CheckoutView
            items={cart}
            user={user}
            onBackToStore={handleNavigateHome}
            onRequireAuth={handleRequireAuth}
            onOrderCreated={() => setCart([])}
            onViewOrders={handleOpenOrders}
          />
        ) : view.page === 'orders' ? (
          <OrderHistoryView
            user={user}
            onBackToStore={handleNavigateHome}
            onRequireAuth={handleRequireAuth}
          />
        ) : (
          <>
            <Hero />
            <CategoryRow />
            <TrendingProducts
              onSelectProduct={handleSelectProduct}
              onAddToCart={handleAddToCart}
            />
            <PromoBanner />
          </>
        )}
      </main>

      <ServiceRow />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={handleOpenCheckout}
      />

      {authModal.open && (
        <AuthModal
          key={`${authModal.mode}-${authModal.notice}`}
          initialMode={authModal.mode}
          notice={authModal.notice}
          onClose={() =>
            setAuthModal((prev) => ({ ...prev, open: false, notice: '' }))
          }
          onSuccess={handleAuthSuccess}
        />
      )}
    </div>
  )
}
