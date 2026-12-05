let currentUserPromise = null

async function requestJson(path, options = {}) {
  const { headers, ...rest } = options
  const response = await fetch(path, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    ...rest,
  })

  let data = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const error = new Error(data?.error || `Request failed (${response.status})`)
    error.status = response.status
    throw error
  }

  return data
}

function normalizeProduct(product) {
  return {
    ...product,
    image: product.imageUrl ?? product.image,
  }
}

export function hasSessionHint() {
  const hasHintCookie = document.cookie
    .split(';')
    .some((part) => part.trim() === 'nexora_logged_in=1')
  if (hasHintCookie) return true

  try {
    return Boolean(localStorage.getItem('nexora_user'))
  } catch {
    return false
  }
}

export async function fetchProducts() {
  const data = await requestJson('/api/products')
  return Array.isArray(data) ? data.map(normalizeProduct) : []
}

export async function fetchProductById(id) {
  const data = await requestJson(`/api/products/${encodeURIComponent(id)}`)
  return normalizeProduct(data)
}

export async function signupUser({ name, email, password }) {
  const payload = { email, password }
  if (name && name.trim()) payload.name = name.trim()
  const data = await requestJson('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  currentUserPromise = Promise.resolve(data.user)
  return data.user
}

export async function loginUser({ email, password }) {
  const data = await requestJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  currentUserPromise = Promise.resolve(data.user)
  return data.user
}

export async function logoutUser() {
  currentUserPromise = null
  await requestJson('/api/auth/logout', { method: 'POST' })
}

/**
 * Deduplicates concurrent/StrictMode calls to /api/auth/me and caches
 * unauthenticated (401) results so it is not repeatedly requested.
 */
export async function fetchCurrentUser() {
  if (!currentUserPromise) {
    currentUserPromise = requestJson('/api/auth/me')
      .then((data) => data.user ?? null)
      .catch((error) => {
        if (error.status === 401) return null
        currentUserPromise = null
        throw error
      })
  }
  return currentUserPromise
}

export async function createOrder({
  items,
  shippingName,
  shippingAddress,
  shippingCity,
  shippingPostalCode,
}) {
  return requestJson('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      items,
      shippingName,
      shippingAddress,
      shippingCity,
      shippingPostalCode,
    }),
  })
}

export async function fetchOrders() {
  const data = await requestJson('/api/orders')
  return Array.isArray(data) ? data : []
}

export async function createPaymentOrder(orderId) {
  return requestJson('/api/payments/create-order', {
    method: 'POST',
    body: JSON.stringify({ orderId }),
  })
}

export async function verifyPayment({
  orderId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) {
  return requestJson('/api/payments/verify', {
    method: 'POST',
    body: JSON.stringify({
      orderId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    }),
  })
}
