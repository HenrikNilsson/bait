import { Router } from "express"
import { authLimiter } from "../middleware/rateLimit.js"
import { csrfMiddleware } from "../middleware/csrf.js"
import { validateCredentials } from "../middleware/auth.js"
import { generateToken, addToken } from "../middleware/auth.js"
import { setSessionCookie } from "../helpers/cookie.js"
import { success, error, htmlTemplate } from "../helpers/response.js"

const router = Router()

router.post("/api/login-complex", authLimiter, csrfMiddleware, (req, res) => {
  const { username, password, action, agree } = req.body

  if (!username || !password) {
    return error(res, "missing username or password", 400)
  }

  if (action !== "login") {
    return error(res, "please select 'Please Log Me In'", 400)
  }

  if (!agree) {
    return error(res, "please agree to the terms", 400)
  }

  if (!validateCredentials(username, password)) {
    return error(res, "invalid credentials", 401)
  }

  const token = generateToken(username)
  addToken(token)
  setSessionCookie(res, token)

  return success(res, { user: username })
})

router.get("/complex-form", (req, res) => {
  const content = `
    <p>Form with dropdown and checkbox required</p>
    <form id="login">
      <div class="form-group">
        <input id="username" placeholder="Username">
      </div>
      <div class="form-group">
        <input id="password" type="password" placeholder="Password">
      </div>
      <div class="form-group">
        <select id="action">
          <option value="">Make a Selection</option>
          <option value="nologin">Don't Log Me In</option>
          <option value="login">Please Log Me In</option>
        </select>
      </div>
      <label class="checkbox-label">
        <input id="agree" type="checkbox"> I love form manipulation!
      </label>
      <button type="submit" class="btn-primary">Login</button>
    </form>
  `
  const script = `<script src="/js/complexClient.js"></script>`
  res.send(htmlTemplate("Complex Form Authentication", content, script))
})

export default router
