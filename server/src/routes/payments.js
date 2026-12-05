import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import {
  createRazorpayClient,
  verifyPaymentSignature,
  verifyWebhookSignature,
} from '../lib/razorpay.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = Router()

router.post('/create-order', requireAuth, async (req, res, next) => {
  try {
    const orderId =
      typeof req.body?.orderId === 'string' ? req.body.orderId.trim() : ''
    if (!orderId) {
      return res.status(400).json({ error: 'orderId is required' })
    }

    const order = await prisma.order.findUnique({ where: { id: orderId } })
    if (!order) {
      return res.status(404).json({ error: 'Order not found' })
    }

    if (order.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' })
    }

    if (order.status !== 'pending') {
      return res
        .status(400)
        .json({ error: `Cannot pay for an order with status "${order.status}"` })
    }

    const amountInPaise = Math.round(order.totalAmount * 100)
    if (amountInPaise <= 0) {
      return res.status(400).json({ error: 'Invalid order amount' })
    }

    const { keyId, client } = createRazorpayClient()
    const razorpayOrder = await client.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: order.id,
      notes: {
        nexoraOrderId: order.id,
        userId: req.user.id,
      },
    })

    await prisma.order.update({
      where: { id: order.id },
      data: { razorpayOrderId: razorpayOrder.id },
    })

    return res.json({
      orderId: order.id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId,
    })
  } catch (error) {
    if (error?.status) {
      return res.status(error.status).json({ error: error.message })
    }
    return next(error)
  }
})

router.post('/verify', requireAuth, async (req, res, next) => {
  try {
    const orderId =
      typeof req.body?.orderId === 'string' ? req.body.orderId.trim() : ''
    const razorpayOrderId =
      typeof (req.body?.razorpayOrderId ?? req.body?.razorpay_order_id) === 'string'
        ? (req.body?.razorpayOrderId ?? req.body?.razorpay_order_id).trim()
        : ''
    const razorpayPaymentId =
      typeof (req.body?.razorpayPaymentId ?? req.body?.razorpay_payment_id) ===
      'string'
        ? (req.body?.razorpayPaymentId ?? req.body?.razorpay_payment_id).trim()
        : ''
    const razorpaySignature =
      typeof (req.body?.razorpaySignature ?? req.body?.razorpay_signature) ===
      'string'
        ? (req.body?.razorpaySignature ?? req.body?.razorpay_signature).trim()
        : ''

    if (
      !orderId ||
      !razorpayOrderId ||
      !razorpayPaymentId ||
      !razorpaySignature
    ) {
      return res.status(400).json({
        verified: false,
        error:
          'orderId, razorpayOrderId, razorpayPaymentId, and razorpaySignature are required',
      })
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    })

    if (!order) {
      return res.status(404).json({ verified: false, error: 'Order not found' })
    }

    if (order.userId !== req.user.id) {
      return res.status(403).json({ verified: false, error: 'Forbidden' })
    }

    if (!order.razorpayOrderId || order.razorpayOrderId !== razorpayOrderId) {
      return res.status(400).json({
        verified: false,
        error: 'Razorpay order ID does not match this order',
      })
    }

    if (order.status === 'paid') {
      if (order.razorpayPaymentId === razorpayPaymentId) {
        return res.json({ verified: true, order })
      }
      return res.status(400).json({
        verified: false,
        error: 'Order is already paid',
      })
    }

    if (order.status !== 'pending') {
      return res.status(400).json({
        verified: false,
        error: `Order cannot be verified in status "${order.status}"`,
      })
    }

    const isValid = verifyPaymentSignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    })

    if (!isValid) {
      return res.status(400).json({
        verified: false,
        error: 'Payment signature verification failed',
      })
    }

    const updatedOrder = await prisma.order.update({
      where: { id: order.id },
      data: {
        status: 'paid',
        razorpayPaymentId,
      },
      include: { items: true },
    })

    return res.json({ verified: true, order: updatedOrder })
  } catch (error) {
    if (error?.status) {
      return res
        .status(error.status)
        .json({ verified: false, error: error.message })
    }
    return next(error)
  }
})

export async function handleRazorpayWebhook(req, res, next) {
  try {
    const signature = req.headers['x-razorpay-signature']
    const rawBody = Buffer.isBuffer(req.body)
      ? req.body
      : Buffer.from(
          typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? {}),
        )

    if (!verifyWebhookSignature(rawBody, signature)) {
      return res.status(400).json({ error: 'Invalid webhook signature' })
    }

    let eventPayload
    try {
      eventPayload = JSON.parse(rawBody.toString('utf8'))
    } catch {
      return res.status(400).json({ error: 'Invalid webhook JSON payload' })
    }

    const eventType = eventPayload?.event
    const paymentEntity = eventPayload?.payload?.payment?.entity
    const orderEntity = eventPayload?.payload?.order?.entity

    const isPaidEvent =
      eventType === 'order.paid' ||
      (eventType === 'payment.captured' &&
        paymentEntity?.status === 'captured')

    if (isPaidEvent) {
      const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id
      const razorpayPaymentId = paymentEntity?.id || null
      const paidAmount = paymentEntity?.amount ?? orderEntity?.amount_paid

      if (typeof razorpayOrderId === 'string' && razorpayOrderId) {
        const order = await prisma.order.findUnique({
          where: { razorpayOrderId },
        })

        if (order && order.status === 'pending') {
          const expectedPaise = Math.round(order.totalAmount * 100)
          if (typeof paidAmount !== 'number' || paidAmount >= expectedPaise) {
            await prisma.order.update({
              where: { id: order.id },
              data: {
                status: 'paid',
                ...(razorpayPaymentId ? { razorpayPaymentId } : {}),
              },
            })
          }
        }
      }
    }

    return res.json({ received: true })
  } catch (error) {
    if (error?.status) {
      return res.status(error.status).json({ error: error.message })
    }
    return next(error)
  }
}

export default router
