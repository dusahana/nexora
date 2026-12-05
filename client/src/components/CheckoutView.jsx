import { useState } from 'react'
import { createOrder } from '../lib/api'
import { startRazorpayPayment } from '../lib/razorpay'
import { ArrowLeftIcon } from './Icons'

export default function CheckoutView({
  items,
  user,
  onBackToStore,
  onRequireAuth,
  onOrderCreated,
  onViewOrders,
}) {
  const [shippingName, setShippingName] = useState(user?.name || '')
  const [shippingAddress, setShippingAddress] = useState('')
  const [shippingCity, setShippingCity] = useState('')
  const [shippingPostalCode, setShippingPostalCode] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirmedOrder, setConfirmedOrder] = useState(null)
  const [paying, setPaying] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const [paymentSuccess, setPaymentSuccess] = useState(false)

  const orderTotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  )

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!user) {
      onRequireAuth('Please log in to place your order')
      return
    }

    if (
      !shippingName.trim() ||
      !shippingAddress.trim() ||
      !shippingCity.trim() ||
      !shippingPostalCode.trim()
    ) {
      setError('Please complete all shipping fields.')
      return
    }

    setSubmitting(true)
    try {
      const order = await createOrder({
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        shippingName: shippingName.trim(),
        shippingAddress: shippingAddress.trim(),
        shippingCity: shippingCity.trim(),
        shippingPostalCode: shippingPostalCode.trim(),
      })
      setConfirmedOrder(order)
      onOrderCreated()
    } catch (err) {
      if (err.status === 401) {
        onRequireAuth('Please log in to place your order')
        return
      }
      setError(err.message || 'Unable to place order. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handlePayNow = async () => {
    if (!confirmedOrder || paying) return
    setPaymentError('')
    setPaying(true)

    try {
      await startRazorpayPayment({
        order: confirmedOrder,
        user,
        onSuccess: (updatedOrder) => {
          setConfirmedOrder(updatedOrder)
          setPaymentSuccess(true)
          setPaymentError('')
          setPaying(false)
        },
        onError: (err) => {
          setPaymentError(err?.message || 'Payment failed. Please try again.')
          setPaying(false)
        },
        onDismiss: () => {
          setPaying(false)
        },
      })
    } catch (err) {
      setPaymentError(
        err?.message || 'Unable to start payment. Please try again.',
      )
      setPaying(false)
    }
  }

  if (confirmedOrder) {
    const isPaid = confirmedOrder.status === 'paid'

    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
              isPaid
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-700'
            }`}
          >
            {isPaid ? 'Payment Confirmed' : 'Order Placed — Payment Pending'}
          </span>
          <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {isPaid ? 'Payment successful!' : 'Thank you for your order!'}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Your order status is{' '}
            <span className="font-semibold capitalize text-slate-900">
              {confirmedOrder.status}
            </span>
            .
          </p>

          {paymentSuccess && (
            <div
              role="status"
              className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
            >
              Payment successful — your order is confirmed and marked as paid.
            </div>
          )}

          {paymentError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
            >
              {paymentError}
            </div>
          )}

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-slate-50 border border-slate-200 p-5 text-sm">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Order ID
              </p>
              <p className="mt-1 font-mono text-xs sm:text-sm font-semibold text-slate-900 break-all">
                {confirmedOrder.id}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                {isPaid ? 'Total Paid' : 'Total Due'}
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                ${confirmedOrder.totalAmount.toFixed(2)}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Shipping Address
              </p>
              <p className="mt-1 text-slate-700">
                {confirmedOrder.shippingName} — {confirmedOrder.shippingAddress},{' '}
                {confirmedOrder.shippingCity} {confirmedOrder.shippingPostalCode}
              </p>
            </div>
          </div>

          {Array.isArray(confirmedOrder.items) && confirmedOrder.items.length > 0 && (
            <ul className="mt-6 divide-y divide-slate-100 border-t border-slate-200">
              {confirmedOrder.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <span className="text-slate-700">
                    {item.productName}{' '}
                    <span className="text-slate-400">× {item.quantity}</span>
                  </span>
                  <span className="font-semibold text-slate-900">
                    ${(item.unitPrice * item.quantity).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            {confirmedOrder.status === 'pending' && (
              <button
                type="button"
                onClick={handlePayNow}
                disabled={paying}
                className="flex-1 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {paying ? 'Opening Razorpay...' : 'Pay Now'}
              </button>
            )}
            <button
              type="button"
              onClick={onBackToStore}
              className="flex-1 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Back to store
            </button>
            <button
              type="button"
              onClick={onViewOrders}
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
            >
              My Orders
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBackToStore}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer mb-6"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        Back to store
      </button>

      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-6">
        Checkout
      </h1>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 text-center shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Your cart is empty
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Add products to your cart before checking out.
          </p>
          <button
            type="button"
            onClick={onBackToStore}
            className="mt-6 rounded-full bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 transition-colors cursor-pointer"
          >
            Back to store
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
          >
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Shipping Details
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Enter the delivery address for your order.
              </p>
            </div>

            <div>
              <label
                htmlFor="shipping-name"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Full Name
              </label>
              <input
                id="shipping-name"
                type="text"
                required
                value={shippingName}
                onChange={(event) => setShippingName(event.target.value)}
                placeholder="Alex Morgan"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>

            <div>
              <label
                htmlFor="shipping-address"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Street Address
              </label>
              <input
                id="shipping-address"
                type="text"
                required
                value={shippingAddress}
                onChange={(event) => setShippingAddress(event.target.value)}
                placeholder="742 Evergreen Terrace"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="shipping-city"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  City
                </label>
                <input
                  id="shipping-city"
                  type="text"
                  required
                  value={shippingCity}
                  onChange={(event) => setShippingCity(event.target.value)}
                  placeholder="Austin"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                />
              </div>

              <div>
                <label
                  htmlFor="shipping-postal-code"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Postal Code
                </label>
                <input
                  id="shipping-postal-code"
                  type="text"
                  required
                  value={shippingPostalCode}
                  onChange={(event) => setShippingPostalCode(event.target.value)}
                  placeholder="78701"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white hover:bg-indigo-600 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? 'Placing order...' : 'Place order'}
            </button>
          </form>

          <aside className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

            <ul className="mt-4 divide-y divide-slate-100">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-4 py-3.5 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Qty {item.quantity} × ${item.price.toFixed(2)}
                    </p>
                  </div>
                  <p className="font-semibold text-slate-900 shrink-0">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-4 border-t border-slate-200 pt-4 flex items-baseline justify-between">
              <span className="text-sm font-medium text-slate-600">
                Order Total
              </span>
              <span className="text-2xl font-bold text-slate-900">
                ${orderTotal.toFixed(2)}
              </span>
            </div>
          </aside>
        </div>
      )}
    </section>
  )
}
