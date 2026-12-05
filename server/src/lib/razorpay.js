import crypto from 'node:crypto'
import Razorpay from 'razorpay'

const PLACEHOLDER_VALUES = new Set([
  'rzp_test_your_test_key_id',
  'your_test_key_secret',
  'your_test_webhook_secret',
  '<test_key_id>',
  '<test_key_secret>',
  '<test_webhook_secret>',
])

function isConfiguredValue(value) {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    !PLACEHOLDER_VALUES.has(value.trim())
  )
}

export function getRazorpayTestCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim()
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim()

  if (!isConfiguredValue(keyId) || !isConfiguredValue(keySecret)) {
    const error = new Error(
      'Razorpay test keys are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env.',
    )
    error.status = 503
    throw error
  }

  if (!keyId.startsWith('rzp_test_')) {
    const error = new Error(
      'Only Razorpay TEST mode keys (rzp_test_*) are permitted.',
    )
    error.status = 500
    throw error
  }

  return { keyId, keySecret }
}

export function getWebhookSecret() {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim()
  if (!isConfiguredValue(secret)) {
    const error = new Error(
      'RAZORPAY_WEBHOOK_SECRET is not configured in server/.env.',
    )
    error.status = 503
    throw error
  }
  return secret
}

export function createRazorpayClient() {
  const { keyId, keySecret } = getRazorpayTestCredentials()
  return {
    keyId,
    client: new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    }),
  }
}

function verifyHmacHex(payload, providedSignature, secret) {
  if (typeof providedSignature !== 'string' || !providedSignature) {
    return false
  }
  const expectedHex = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex')

  const expectedBuf = Buffer.from(expectedHex, 'utf8')
  const providedBuf = Buffer.from(providedSignature.trim(), 'utf8')
  if (expectedBuf.length !== providedBuf.length) {
    return false
  }
  return crypto.timingSafeEqual(expectedBuf, providedBuf)
}

export function verifyPaymentSignature({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) {
  const { keySecret } = getRazorpayTestCredentials()
  const payload = `${razorpayOrderId}|${razorpayPaymentId}`
  return verifyHmacHex(payload, razorpaySignature, keySecret)
}

export function verifyWebhookSignature(rawBody, providedSignature) {
  const webhookSecret = getWebhookSecret()
  return verifyHmacHex(rawBody, providedSignature, webhookSecret)
}
