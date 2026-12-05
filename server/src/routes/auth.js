import bcrypt from 'bcrypt'
import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { prisma } from '../lib/prisma.js'
import {
  clearSessionCookie,
  setSessionCookie,
} from '../lib/session.js'
import { requireAuth } from '../middleware/requireAuth.js'

const router = Router()

const BCRYPT_SALT_ROUNDS = 12
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many authentication attempts. Please try again later.',
  },
})

function normalizeEmail(raw) {
  if (typeof raw !== 'string') return ''
  return raw.trim().toLowerCase()
}

function sanitizeUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt,
  }
}

router.post('/signup', authLimiter, async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body?.email)
    const password = req.body?.password
    const rawName = req.body?.name

    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Valid email is required' })
    }

    if (
      typeof password !== 'string' ||
      password.length < 6 ||
      password.length > 128
    ) {
      return res
        .status(400)
        .json({ error: 'Password must be between 6 and 128 characters' })
    }

    let name
    if (rawName !== undefined) {
      if (
        typeof rawName !== 'string' ||
        rawName.trim().length === 0 ||
        rawName.trim().length > 100
      ) {
        return res
          .status(400)
          .json({ error: 'Name must be between 1 and 100 characters' })
      }
      name = rawName.trim()
    } else {
      name = email.split('@')[0]
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return res.status(409).json({ error: 'Email is already registered' })
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS)

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
      },
    })

    setSessionCookie(res, user.id)
    return res.status(201).json({ user: sanitizeUser(user) })
  } catch (error) {
    if (error?.code === 'P2002') {
      return res.status(409).json({ error: 'Email is already registered' })
    }
    return next(error)
  }
})

router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body?.email)
    const password = req.body?.password

    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Valid email is required' })
    }

    if (
      typeof password !== 'string' ||
      password.length === 0 ||
      password.length > 128
    ) {
      return res.status(400).json({ error: 'Password is required' })
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash)
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    setSessionCookie(res, user.id)
    return res.json({ user: sanitizeUser(user) })
  } catch (error) {
    return next(error)
  }
})

router.post('/logout', (_req, res) => {
  clearSessionCookie(res)
  return res.json({ message: 'Logged out' })
})

router.get('/me', requireAuth, (req, res) => {
  return res.json({ user: req.user })
})

export default router
