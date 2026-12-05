import { createPaymentOrder, verifyPayment } from './api'

const RAZORPAY_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js'
let razorpayScriptPromise = null

export function loadRazorpayCheckout() {
  if (typeof window !== 'undefined' && typeof window.Razorpay === 'function') {
    return Promise.resolve(window.Razorpay)
  }

  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector(
        `script[src="${RAZORPAY_SCRIPT_URL}"]`,
      )
      if (existing) {
        existing.addEventListener('load', () => resolve(window.Razorpay), {
          once: true,
        })
        existing.addEventListener(
          'error',
          () => {
            razorpayScriptPromise = null
            reject(new Error('Failed to load Razorpay checkout SDK.'))
          },
          { once: true },
        )
        return
      }

      const script = document.createElement('script')
      script.src = RAZORPAY_SCRIPT_URL
      script.async = true
      script.onload = () => {
        if (typeof window.Razorpay === 'function') {
          resolve(window.Razorpay)
        } else {
          razorpayScriptPromise = null
          reject(new Error('Razorpay checkout SDK did not initialize.'))
        }
      }
      script.onerror = () => {
        razorpayScriptPromise = null
        reject(new Error('Failed to load Razorpay checkout SDK.'))
      }
      document.body.appendChild(script)
    })
  }

  return razorpayScriptPromise
}

/**
 * Initiates a Razorpay test-mode checkout modal for a pending order and verifies
 * the payment server-side before marking the order paid.
 */
export async function startRazorpayPayment({
  order,
  user,
  onSuccess,
  onError,
  onDismiss,
}) {
  const [paymentOrder, Razorpay] = await Promise.all([
    createPaymentOrder(order.id),
    loadRazorpayCheckout(),
  ])

  let settled = false

  const rzp = new Razorpay({
    key: paymentOrder.keyId,
    amount: paymentOrder.amount,
    currency: paymentOrder.currency,
    name: 'Nexora',
    description: `Order #${order.id}`,
    order_id: paymentOrder.razorpayOrderId,
    prefill: {
      name: user?.name || order.shippingName || '',
      ...(user?.email ? { email: user.email } : {}),
    },
    theme: {
      color: '#4f46e5',
    },
    handler: async (response) => {
      settled = true
      try {
        const result = await verifyPayment({
          orderId: order.id,
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        })
        if (result?.verified && result.order) {
          onSuccess(result.order)
        } else {
          onError(new Error(result?.error || 'Payment verification failed.'))
        }
      } catch (err) {
        onError(err)
      }
    },
    modal: {
      ondismiss: () => {
        if (!settled && onDismiss) onDismiss()
      },
    },
  })

  rzp.on('payment.failed', (failure) => {
    settled = true
    const message =
      failure?.error?.description ||
      failure?.error?.reason ||
      'Payment failed. Please try again.'
    onError(new Error(message))
  })

  rzp.open()
}
