import { Router } from "express"
import { authLimiter } from "../middleware/rateLimit.js"
import { validateCredentials } from "../middleware/auth.js"
import { generateToken, addToken } from "../middleware/auth.js"
import { success, error, htmlTemplate } from "../helpers/response.js"

const router = Router()

router.get("/api/http-auth", authLimiter, (req, res) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith("Basic ")) {
    return error(res, "missing or invalid Authorization header", 401)
  }

  const base64Credentials = authHeader.slice(6)
  const credentials = Buffer.from(base64Credentials, "base64").toString("ascii")
  const [username, password] = credentials.split(":")

  if (!validateCredentials(username, password)) {
    return error(res, "invalid credentials", 401)
  }

  const token = generateToken(username)
  addToken(token)

  return success(res, { token, user: username })
})

router.get("/http-auth", (req, res) => {
  const content = `
    <p>Uses Authorization header with Basic scheme</p>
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
  const script = `<script src="/js/httpAuthClient.js"></script>`
  res.send(htmlTemplate("HTTP Basic Authentication", content, script))
})

export default router
