import { Router } from "express"
import jwt from "jsonwebtoken"
import { authLimiter } from "../middleware/rateLimit.js"
import { validateCredentials, addToken } from "../middleware/auth.js"
import { success, error, htmlTemplate } from "../helpers/response.js"

const router = Router()

const JWT_SECRET = process.env.JWT_SECRET || "loginlab-jwt-secret-key-change-in-production"
const JWT_EXPIRY = process.env.JWT_EXPIRY || "1h"

router.post("/api/login-jwt", authLimiter, (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return error(res, "missing username or password", 400)
  }

  if (!validateCredentials(username, password)) {
    return error(res, "invalid credentials", 401)
  }

  const token = jwt.sign(
    { sub: username, iat: Math.floor(Date.now() / 1000) },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  )

  addToken(token)
  return success(res, { token, tokenType: "Bearer" })
})

router.get("/api/me-jwt", (req, res) => {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return error(res, "missing or invalid authorization header", 401)
  }

  const token = authHeader.slice(7)

  try {
    const payload = jwt.verify(token, JWT_SECRET)
    return success(res, {
      authenticated: true,
      user: payload.sub,
      expires: new Date(payload.exp * 1000).toISOString()
    })
  } catch (err) {
    return error(res, "invalid or expired token", 401)
  }
})

router.get("/jwt", (req, res) => {
  const content = `
    <p>JWT (JSON Web Token) authentication - stateless token-based auth</p>
    <form id="login">
      <div class="form-group">
        <input id="username" placeholder="Username">
      </div>
      <div class="form-group">
        <input id="password" type="password" placeholder="Password">
      </div>
      <button type="submit" class="btn-primary">Login</button>
    </form>
    <div id="result"></div>
  `
  const script = `<script src="/js/jwtClient.js"></script>`
  res.send(htmlTemplate("JWT Authentication", content, script))
})

export default router
