import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = Router()

router.use(requireAuth)

function validateRequiredText(value, label, maxLength = 200) {
  if (typeof value !== 'string') {
    return { error: `${label} is required` }
  }
  const trimmed = value.trim()
  if (trimmed.length === 0) {
    return { error: `${label} cannot be empty` }
  }
  if (trimmed.length > maxLength) {
    return { error: `${label} must be at most ${maxLength} characters` }
  }
  return { value: trimmed }
}

function validateShipping(body) {
  const shipping = body?.shipping && typeof body.shipping === 'object' ? body.shipping : {}

  const fields = [
    ['shippingName', body?.shippingName ?? shipping.name, 'Shipping name', 120],
    ['shippingAddress', body?.shippingAddress ?? shipping.address, 'Shipping address', 250],
    ['shippingCity', body?.shippingCity ?? shipping.city, 'Shipping city', 120],
    ['shippingPostalCode', body?.shippingPostalCode ?? shipping.postalCode, 'Shipping postal code', 30],
  ]

  const result = {}
  for (const [key, raw, label, maxLen] of fields) {
    const check = validateRequiredText(raw, label, maxLen)
    if (check.error) return { error: check.error }
    result[key] = check.value
  }

  return { data: result }
}

function validateAndMergeItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { error: 'Order must contain at least one item' }
  }
  if (rawItems.length > 100) {
    return { error: 'Order cannot contain more than 100 line items' }
  }

  const quantityByProductId = new Map()
  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') {
      return { error: 'Each order item must be an object' }
    }
    const productId = typeof entry.productId === 'string' ? entry.productId.trim() : ''
    if (!productId) {
      return { error: 'Each order item requires a valid productId' }
    }
    if (
      typeof entry.quantity !== 'number' ||
      !Number.isInteger(entry.quantity) ||
      entry.quantity <= 0 ||
      entry.quantity > 1000
    ) {
      return { error: 'Item quantity must be a positive integer (1-1000)' }
    }
    quantityByProductId.set(
      productId,
      (quantityByProductId.get(productId) || 0) + entry.quantity,
    )
  }

  return { quantityByProductId }
}

router.post('/', async (req, res, next) => {
  try {
    const shippingCheck = validateShipping(req.body)
    if (shippingCheck.error) {
      return res.status(400).json({ error: shippingCheck.error })
    }

    const itemsCheck = validateAndMergeItems(req.body?.items)
    if (itemsCheck.error) {
      return res.status(400).json({ error: itemsCheck.error })
    }

    const { quantityByProductId } = itemsCheck
    const requestedIds = [...quantityByProductId.keys()]

    const products = await prisma.product.findMany({
      where: { id: { in: requestedIds } },
    })

    const productsById = new Map(products.map((product) => [product.id, product]))
    const missingProductIds = requestedIds.filter((id) => !productsById.has(id))
    if (missingProductIds.length > 0) {
      return res.status(400).json({
        error: 'One or more requested products do not exist',
        missingProductIds,
      })
    }

    // Calculate unit prices and order total strictly from database records.
    let totalCents = 0
    const orderItemsData = requestedIds.map((productId) => {
      const product = productsById.get(productId)
      const quantity = quantityByProductId.get(productId)
      const unitPrice = product.price
      totalCents += Math.round(unitPrice * 100) * quantity

      return {
        productId: product.id,
        productName: product.name,
        quantity,
        unitPrice,
      }
    })

    const totalAmount = totalCents / 100

    const order = await prisma.order.create({
      data: {
        userId: req.user.id,
        totalAmount,
        status: 'pending',
        ...shippingCheck.data,
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: true,
      },
    })

    return res.status(201).json(order)
  } catch (error) {
    return next(error)
  }
})

router.get('/', async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: { items: true },
    })
    return res.json(orders)
  } catch (error) {
    return next(error)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const id = typeof req.params.id === 'string' ? req.params.id.trim() : ''
    if (!id) {
      return res.status(400).json({ error: 'Invalid order id' })
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    })

    if (!order) {
      return res.status(404).json({ error: 'Order not found' })
    }

    if (order.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden' })
    }

    return res.json(order)
  } catch (error) {
    return next(error)
  }
})

export default router
