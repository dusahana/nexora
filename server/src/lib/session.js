import crypto from 'node:crypto'

export const SESSION_COOKIE_NAME = 'nexora_session'
export const SESSION_HINT_COOKIE_NAME = 'nexora_logged_in'
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000

function getSessionSecret() {
  const secret = process.env.SESSION_SECRET
  if (secret) return secret
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET must be set in production')
  }
  return 'nexora-dev-session-secret-change-in-production'
}

function getCookieOptions({ httpOnly = true } = {}) {
  return {
    httpOnly,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  }
}

export function signSessionToken(userId) {
  const payload = Buffer.from(
    JSON.stringify({
      sub: userId,
      exp: Date.now() + SESSION_TTL_MS,
    }),
  ).toString('base64url')

  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url')

  return `${payload}.${signature}`
}

export function verifySessionToken(token) {
  if (typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 2) return null

  const [payload, signature] = parts
  if (!payload || !signature) return null

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url')

  const sigBuf = Buffer.from(signature)
  const expectedBuf = Buffer.from(expectedSig)
  if (sigBuf.length !== expectedBuf.length) return null
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    if (
      !parsed ||
      typeof parsed.sub !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= Date.now()
    ) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function parseCookies(cookieHeader) {
  const cookies = {}
  if (typeof cookieHeader !== 'string' || !cookieHeader) return cookies

  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=')
    if (eqIndex <= 0) continue
    const key = part.slice(0, eqIndex).trim()
    const value = part.slice(eqIndex + 1).trim()
    try {
      cookies[key] = decodeURIComponent(value)
    } catch {
      cookies[key] = value
    }
  }
  return cookies
}

export function setSessionCookie(res, userId) {
  const token = signSessionToken(userId)
  res.cookie(SESSION_COOKIE_NAME, token, {
    ...getCookieOptions({ httpOnly: true }),
    maxAge: SESSION_TTL_MS,
  })
  res.cookie(SESSION_HINT_COOKIE_NAME, '1', {
    ...getCookieOptions({ httpOnly: false }),
    maxAge: SESSION_TTL_MS,
  })
}

export function ensureSessionHintCookie(res) {
  res.cookie(SESSION_HINT_COOKIE_NAME, '1', {
    ...getCookieOptions({ httpOnly: false }),
    maxAge: SESSION_TTL_MS,
  })
}

export function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE_NAME, getCookieOptions({ httpOnly: true }))
  res.clearCookie(SESSION_HINT_COOKIE_NAME, getCookieOptions({ httpOnly: false }))
}
