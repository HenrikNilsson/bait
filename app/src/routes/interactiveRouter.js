import { Router } from "express"
import { authLimiter } from "../middleware/rateLimit.js"
import { csrfMiddleware } from "../middleware/csrf.js"
import { validateCredentials } from "../middleware/auth.js"
import { generateToken, addToken } from "../middleware/auth.js"
import { setSessionCookie } from "../helpers/cookie.js"
import { success, error, htmlTemplate } from "../helpers/response.js"

const router = Router()

router.post("/api/login-interactive", authLimiter, csrfMiddleware, (req, res) => {
  const { username, password, captchaText } = req.body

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

router.get("/interactive", (req, res) => {
  const content = `
    <p>Requires solving a CAPTCHA (mocked - any input works)</p>
    <form id="login">
      <div class="form-group">
        <input id="username" placeholder="Username">
      </div>
      <div class="form-group">
        <input id="password" type="password" placeholder="Password">
      </div>
      <div class="form-group info-box">
        <strong>CAPTCHA:</strong> Type anything below
      </div>
      <div class="form-group">
        <input id="captcha-input" placeholder="Enter CAPTCHA text">
      </div>
      <button type="submit" class="btn-primary">Login</button>
    </form>
  `
  const script = `<script src="/js/interactiveClient.js"></script>`
  res.send(htmlTemplate("Interactive Authentication", content, script))
})

export default router
