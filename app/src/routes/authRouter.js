import { Router } from "express"
import { authLimiter } from "../middleware/rateLimit.js"
import { generateCsrfToken, csrfMiddleware } from "../middleware/csrf.js"
import {
  generateToken,
  isTokenValid,
  addToken,
  removeToken,
  clearAllTokens,
  validateCredentials
} from "../middleware/auth.js"
import { setSessionCookie, clearSessionCookie } from "../helpers/cookie.js"
import { success, error } from "../helpers/response.js"

const router = Router()

const RESET_CONFIRMATION = process.env.RESET_CONFIRMATION || "reset-all-sessions"

router.post("/api/login", authLimiter, (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return error(res, "missing username or password", 400)
  }

  if (!validateCredentials(username, password)) {
    return error(res, "invalid credentials", 401)
  }

  const token = generateToken(username)
  addToken(token)

  return success(res, { token, user: username })
})

router.post("/api/login-cookie", authLimiter, csrfMiddleware, (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return error(res, "missing username or password", 400)
  }

  if (!validateCredentials(username, password)) {
    return error(res, "invalid credentials", 401)
  }

  const token = generateToken(username)
  addToken(token)
  setSessionCookie(res, token)

  return success(res, { user: username })
})

router.get("/api/csrf", (req, res) => {
  const token = generateCsrfToken()
  return res.json({ token })
})

router.get("/api/me", (req, res) => {
  const cookieToken = req.cookies.session_id
  const headerToken = req.headers.authorization?.replace(/^Bearer /i, "")
  const queryToken = req.query.token
  const token = cookieToken || headerToken || queryToken

  if (token && isTokenValid(token)) {
    return success(res, {
      authenticated: true,
      type: cookieToken ? "cookie" : "header"
    })
  }

  return res.status(401).json({ authenticated: false })
})

router.post("/api/logout", (req, res) => {
  const cookieToken = req.cookies.session_id
  const headerToken = req.headers.authorization?.replace(/^Bearer /i, "")
  const bodyToken = req.body?.token

  if (cookieToken) removeToken(cookieToken)
  if (headerToken) removeToken(headerToken)
  if (bodyToken) removeToken(bodyToken)

  clearSessionCookie(res)

  return success(res, { message: "Logged out successfully" })
})

router.post("/api/reset", (req, res) => {
  const { confirmation } = req.body

  if (confirmation !== RESET_CONFIRMATION) {
    return error(res, `Invalid confirmation. Send { "confirmation": "${RESET_CONFIRMATION}" } to reset all sessions`, 400)
  }

  clearAllTokens()

  return success(res, { message: "All sessions have been reset" })
})

router.get("/health", (req, res) => {
  res.send("ok")
})

export default router
