import crypto from "crypto"

const validTokens = new Map()
const TOKEN_TTL_MS = parseInt(process.env.TOKEN_TTL_MS) || 60 * 60 * 1000

const VALID_CREDENTIALS = {
  "test": "password",
  "admin": "admin123",
  "user": "user123"
}

export function generateToken(username) {
  const sanitized = username.replace(/[^a-zA-Z0-9]/g, "")
  const randomBytes = crypto.randomBytes(16).toString("hex")
  return `loginlab_${sanitized}_${randomBytes}`
}

export function isTokenValid(token) {
  if (!validTokens.has(token)) return false
  const createdAt = validTokens.get(token)
  if (Date.now() - createdAt > TOKEN_TTL_MS) {
    validTokens.delete(token)
    return false
  }
  return true
}

export function addToken(token) {
  validTokens.set(token, Date.now())
}

export function removeToken(token) {
  validTokens.delete(token)
}

export function clearAllTokens() {
  validTokens.clear()
}

export function validateCredentials(username, password) {
  if (!username || !password) {
    return false
  }
  return VALID_CREDENTIALS[username] === password
}

export function cleanupExpiredTokens() {
  const now = Date.now()
  for (const [token, createdAt] of validTokens) {
    if (now - createdAt > TOKEN_TTL_MS) {
      validTokens.delete(token)
    }
  }
}

export function requireAuth(req, res, next) {
  const cookieToken = req.cookies.session_id
  const headerToken = req.headers.authorization?.replace(/^Bearer /i, "")
  const token = cookieToken || headerToken

  if (!token || !isTokenValid(token)) {
    return res.status(401).json({ authenticated: false })
  }

  req.user = { token, type: cookieToken ? "cookie" : "header" }
  next()
}

export default {
  generateToken,
  isTokenValid,
  addToken,
  removeToken,
  clearAllTokens,
  validateCredentials,
  cleanupExpiredTokens,
  requireAuth
}
