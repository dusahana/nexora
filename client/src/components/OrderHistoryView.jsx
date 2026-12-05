import { useEffect, useState } from 'react'
import { fetchOrders } from '../lib/api'
import { startRazorpayPayment } from '../lib/razorpay'
import { ArrowLeftIcon } from './Icons'

const STATUS_BADGE_STYLES = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
}

export default function OrderHistoryView({
  user,
  onBackToStore,
  onRequireAuth,
}) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [payingOrderId, setPayingOrderId] = useState(null)
  const [paymentFeedback, setPaymentFeedback] = useState(null)

  useEffect(() => {
    let active = true

    fetchOrders()
      .then((data) => {
        if (!active) return
        setOrders(data)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        if (err.status === 401) {
          onRequireAuth('Please log in to view your orders')
        }
        setError(err.message || 'Unable to load your orders.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [reloadKey, onRequireAuth])

  const handleRetry = () => {
    setLoading(true)
    setError('')
    setReloadKey((prev) => prev + 1)
  }

  const handlePayNow = async (order) => {
    if (payingOrderId) return
    setPaymentFeedback(null)
    setPayingOrderId(order.id)

    try {
      await startRazorpayPayment({
        order,
        user,
        onSuccess: (updatedOrder) => {
          setOrders((prev) =>
            prev.map((item) =>
              item.id === updatedOrder.id ? updatedOrder : item,
            ),
          )
          setPaymentFeedback({
            orderId: updatedOrder.id,
            type: 'success',
            message: 'Payment successful',
          })
          setPayingOrderId(null)
        },
        onError: (err) => {
          setPaymentFeedback({
            orderId: order.id,
            type: 'error',
            message: err?.message || 'Payment failed. Please try again.',
          })
          setPayingOrderId(null)
        },
        onDismiss: () => {
          setPayingOrderId(null)
        },
      })
    } catch (err) {
      setPaymentFeedback({
        orderId: order.id,
        type: 'error',
        message: err?.message || 'Unable to start payment. Please try again.',
      })
      setPayingOrderId(null)
    }
  }

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBackToStore}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer mb-6"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        Back to store
      </button>

      <div className="flex items-baseline justify-between mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          My Orders
        </h1>
        {!loading && !error && (
          <span className="text-sm text-slate-500">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </span>
        )}
      </div>

      {loading ? (
        <div aria-label="Loading orders" className="space-y-4">
          {Array.from({ length: 2 }, (_, index) => (
            <div
              key={index}
              className="rounded-3xl border border-slate-200 bg-white p-6 animate-pulse space-y-4"
            >
              <div className="flex justify-between">
                <div className="h-5 w-44 rounded bg-slate-200" />
                <div className="h-6 w-20 rounded-full bg-slate-200" />
              </div>
              <div className="h-4 w-3/4 rounded bg-slate-200" />
              <div className="h-4 w-1/2 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-3xl border border-rose-200 bg-rose-50 px-6 py-8 text-center"
        >
          <p className="text-sm font-semibold text-rose-800">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-4 rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-600 transition-colors cursor-pointer"
          >
            Try again
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 text-center shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            No orders yet
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Once you place an order, it will appear here with its status and
            items.
          </p>
          <button
            type="button"
            onClick={onBackToStore}
            className="mt-6 rounded-full bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 transition-colors cursor-pointer"
          >
            Start shopping
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const statusClass =
              STATUS_BADGE_STYLES[order.status] ||
              'bg-slate-100 text-slate-700 border-slate-200'
            const orderDate = new Date(order.createdAt).toLocaleString(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short',
            })
            const isPayingThis = payingOrderId === order.id
            const feedback =
              paymentFeedback?.orderId === order.id ? paymentFeedback : null

            return (
              <article
                key={order.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                      Order {order.id}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-600">{orderDate}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusClass}`}
                    >
                      {order.status}
                    </span>
                    <span className="text-lg font-bold text-slate-900">
                      ${order.totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>

                <ul className="divide-y divide-slate-100 py-2">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-4 py-2.5 text-sm"
                    >
                      <span className="text-slate-700">
                        {item.productName}{' '}
                        <span className="text-slate-400">
                          × {item.quantity} (${item.unitPrice.toFixed(2)} each)
                        </span>
                      </span>
                      <span className="font-semibold text-slate-900 shrink-0">
                        ${(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>

                {feedback && (
                  <div
                    role={feedback.type === 'error' ? 'alert' : 'status'}
                    className={`mt-3 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${feedback.type === 'error'
                        ? 'border-rose-200 bg-rose-50 text-rose-700'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      }`}
                  >
                    {feedback.message}
                  </div>
                )}

                <div className="mt-2 border-t border-slate-100 pt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">
                    Shipping to: {order.shippingName}, {order.shippingAddress},{' '}
                    {order.shippingCity} {order.shippingPostalCode}
                  </p>

                  {order.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => handlePayNow(order)}
                      disabled={Boolean(payingOrderId)}
                      className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isPayingThis ? 'Opening Razorpay...' : 'Pay Now'}
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
