import crypto from "crypto"

const csrfTokens = new Map()
const CSRF_TTL_MS = parseInt(process.env.CSRF_TTL_MS) || 60 * 60 * 1000

export function generateCsrfToken() {
  const token = crypto.randomBytes(32).toString("hex")
  csrfTokens.set(token, Date.now())
  return token
}

export function validateCsrfToken(token) {
  if (!token || !csrfTokens.has(token)) {
    return false
  }

  const createdAt = csrfTokens.get(token)
  if (Date.now() - createdAt > CSRF_TTL_MS) {
    csrfTokens.delete(token)
    return false
  }

  csrfTokens.delete(token)
  return true
}

export function csrfMiddleware(req, res, next) {
  const token = req.headers["x-csrf-token"]

  if (!validateCsrfToken(token)) {
    return res.status(403).json({ error: "Invalid or missing CSRF token" })
  }

  next()
}

export function cleanupCsrfTokens() {
  const now = Date.now()
  for (const [token, createdAt] of csrfTokens) {
    if (now - createdAt > CSRF_TTL_MS) {
      csrfTokens.delete(token)
    }
  }
}

export default {
  generateCsrfToken,
  validateCsrfToken,
  csrfMiddleware,
  cleanupCsrfTokens
}
