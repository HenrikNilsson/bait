import { Router } from "express"
import { authLimiter } from "../middleware/rateLimit.js"
import { csrfMiddleware } from "../middleware/csrf.js"
import { validateCredentials } from "../middleware/auth.js"
import { generateToken, addToken } from "../middleware/auth.js"
import { setSessionCookie } from "../helpers/cookie.js"
import { success, error, htmlTemplate } from "../helpers/response.js"

const router = Router()

router.post("/api/login-delay", authLimiter, csrfMiddleware, (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return error(res, "missing username or password", 400)
  }

  if (!validateCredentials(username, password)) {
    return error(res, "invalid credentials", 401)
  }

  const delay = Math.random() * 5000

  setTimeout(() => {
    const token = generateToken(username)
    addToken(token)
    setSessionCookie(res, token)

    return success(res, { user: username })
  }, delay)
})

router.get("/delay", (req, res) => {
  const content = `
    <p>Response takes 0-5 seconds randomly</p>
    <form id="login">
      <div class="form-group">
        <input id="username" placeholder="Username">
      </div>
      <div class="form-group">
        <input id="password" type="password" placeholder="Password">
      </div>
      <button type="submit" class="btn-primary">Login</button>
    </form>
  `
  const script = `<script src="/js/delayClient.js"></script>`
  res.send(htmlTemplate("Delayed Login Challenge", content, script))
})

export default router
