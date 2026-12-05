import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import authRouter from './routes/auth.js'
import ordersRouter from './routes/orders.js'
import paymentsRouter, { handleRazorpayWebhook } from './routes/payments.js'
import productsRouter from './routes/products.js'

const app = express()
const port = Number(process.env.PORT) || 4000
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173'

app.use(
  cors({
    origin: clientOrigin,
    credentials: true,
  }),
)

// Razorpay webhook requires the raw request body for HMAC signature verification.
app.post(
  '/api/payments/webhook',
  express.raw({ type: 'application/json', limit: '200kb' }),
  handleRazorpayWebhook,
)

app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/auth', authRouter)
app.use('/api/orders', ordersRouter)
app.use('/api/payments', paymentsRouter)
app.use('/api/products', productsRouter)

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON payload' })
  }
  if (err?.code === 'ECONNREFUSED' || err?.code === 'P1001') {
    console.error(`Database connection error (${err.code}): PostgreSQL is not reachable.`)
    return res.status(503).json({
      error: 'Database unavailable. Ensure Docker Desktop and PostgreSQL are running.',
    })
  }
  console.error('Unhandled server error:', err?.code || '', err?.message || err)
  return res.status(500).json({ error: 'Internal server error' })
})

app.listen(port, () => {
  console.log(`Nexora server listening on http://localhost:${port}`)
})
