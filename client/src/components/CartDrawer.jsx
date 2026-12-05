import { useEffect } from 'react'
import { CartIcon, CloseIcon } from './Icons'
import QuantitySelector from './QuantitySelector'

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}) {
  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  )

  return (
    <div
      className={`fixed inset-0 z-40 transition-all duration-300 ${
        isOpen ? 'pointer-events-auto visible' : 'pointer-events-none invisible'
      }`}
      aria-hidden={!isOpen}
    >
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={`fixed inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-bold text-slate-900">Your Cart</h2>
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-indigo-50 px-2 text-xs font-semibold text-indigo-600">
              {totalCount}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <CartIcon className="w-8 h-8" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              Your cart is empty
            </h3>
            <p className="mt-1.5 text-sm text-slate-500 max-w-xs">
              Browse our collection and add your favorite items to get started.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-full bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 transition-colors cursor-pointer"
            >
              Continue shopping
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-slate-100 overflow-y-auto px-6 py-2">
              {items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-xl bg-slate-100 object-cover border border-slate-100"
                  />

                  <div className="flex flex-1 flex-col min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 truncate">
                        {item.name}
                      </h3>
                      <p className="text-sm font-bold text-slate-900 shrink-0">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>

                    <p className="mt-0.5 text-xs text-slate-500">
                      ${item.price.toFixed(2)} each
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <QuantitySelector
                        size="sm"
                        quantity={item.quantity}
                        onDecrement={() =>
                          onUpdateQuantity(item.id, item.quantity - 1)
                        }
                        onIncrement={() =>
                          onUpdateQuantity(item.id, item.quantity + 1)
                        }
                      />

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="text-xs font-medium text-rose-600 hover:text-rose-700 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-slate-200 bg-slate-50/70 px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Subtotal
                </span>
                <span className="text-xl font-bold text-slate-900">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Shipping and taxes calculated at checkout.
              </p>

              <button
                type="button"
                onClick={onCheckout}
                className="mt-4 w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-600 transition-colors cursor-pointer"
              >
                Checkout
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
