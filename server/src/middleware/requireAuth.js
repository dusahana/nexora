import { prisma } from '../lib/prisma.js'
import {
  clearSessionCookie,
  ensureSessionHintCookie,
  parseCookies,
  SESSION_COOKIE_NAME,
  SESSION_HINT_COOKIE_NAME,
  verifySessionToken,
} from '../lib/session.js'

/**
 * Verifies the signed HTTP-only session cookie, loads the authenticated user,
 * and attaches `req.user`. Responds with 401 if unauthenticated.
 */
export async function requireAuth(req, res, next) {
  try {
    const cookies = parseCookies(req.headers.cookie)
    const token = cookies[SESSION_COOKIE_NAME]
    const session = verifySessionToken(token)

    if (!session) {
      clearSessionCookie(res)
      return res.status(401).json({ error: 'Authentication required' })
    }

    const user = await prisma.user.findUnique({
      where: { id: session.sub },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
      },
    })

    if (!user) {
      clearSessionCookie(res)
      return res.status(401).json({ error: 'Authentication required' })
    }

    if (cookies[SESSION_HINT_COOKIE_NAME] !== '1') {
      ensureSessionHintCookie(res)
    }

    req.user = user
    return next()
  } catch (error) {
    return next(error)
  }
}
